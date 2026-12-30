<script setup lang="ts">
import {useMediaQuery, useResizeObserver} from "@vueuse/core";
import {computed, onBeforeUnmount, onMounted, reactive, ref, shallowRef, useTemplateRef, watch} from "vue";
import type {B2CPriceSearchReference, B2CProduct} from "@/offre/api";
import OffreMapClusterBadge from "@/offre/components/results/OffreMapClusterBadge/OffreMapClusterBadge.vue";
import OffreMapMarker from "@/offre/components/results/OffreMapMarker/OffreMapMarker.vue";
import OffreMapOverlayCard from "@/offre/components/results/OffreMapOverlayCard/OffreMapOverlayCard.vue";
import OffreMapSidebar from "@/offre/components/results/OffreMapSidebar/OffreMapSidebar.vue";
import {useOffreMapHotelOffers} from "@/offre/composables/useOffreMapHotelOffers";
import {useOffreMapLocation} from "@/offre/composables/useOffreMapLocation";
import {useOffreMapSelection} from "@/offre/composables/useOffreMapSelection";
import {
	useOffreMapOverlayState,
	useOffreMapPointsState
} from "@/offre/composables/useOffreMapViewState";
import type {NormalizedOffreWidgetOptions} from "@/offre/lib/payload";
import {
	getMapClusterPriceRange,
	normalizeMapCoordinate,
	resolveMapHotelOfferRequestIds,
	resolveMapPopupOffset,
	resolveMapPopupPosition
} from "@/offre/lib/offre-map";
import {
	createYmapsOptions,
	initYmaps,
	YandexMap,
	YandexMapClusterer,
	YandexMapControls,
	YandexMapDefaultFeaturesLayer,
	YandexMapDefaultSchemeLayer,
	YandexMapListener,
	YandexMapMarker,
	YandexMapPopupMarker,
	YandexMapZoomControl
} from "vue-yandex-maps";

const YMAPS_API_KEY = import.meta.env.VITE_YMAPS_API_KEY?.trim() ?? "";
let ymapsOptionsConfigured = false;
let ymapsInitializationPromise: Promise<void> | null = null;

function ensureYmapsInitialized(apiKey: string) {
	if (!ymapsOptionsConfigured) {
		createYmapsOptions({apikey: apiKey});
		ymapsOptionsConfigured = true;
	}

	if (!ymapsInitializationPromise) {
		ymapsInitializationPromise = initYmaps().catch((error) => {
			ymapsInitializationPromise = null;
			throw error;
		});
	}

	return ymapsInitializationPromise;
}

function resolveInitialMapLocation(products: B2CProduct[]) {
	for (const product of products) {
		const latitude = normalizeMapCoordinate(product.hotel?.coordinates?.latitude);
		const longitude = normalizeMapCoordinate(product.hotel?.coordinates?.longitude);

		if (latitude !== null && longitude !== null) {
			return {
				center: [longitude, latitude] as [number, number],
				zoom: 9
			};
		}
	}

	return {
		center: [37.617644, 55.755819] as [number, number],
		zoom: 9
	};
}

const props = defineProps<{
	visibleProducts: B2CProduct[];
	isLoadingBase?: boolean;
	pricingMode?: unknown;
	searchOptions: NormalizedOffreWidgetOptions;
	productReference: B2CPriceSearchReference;
	selectedDepartureName: string;
}>();

const mapInitError = ref(false);
const ymapsInitialized = ref(false);
const map = shallowRef();
const mapCanvas = useTemplateRef<HTMLElement>("mapCanvas");
const popupContent = useTemplateRef<HTMLElement>("popupContent");
const popupPosition = ref<ReturnType<typeof resolveMapPopupPosition>>("top");
let popupPositionFrame: number | undefined;

const hotelSearchQuery = ref("");
const requestedHotelIds = shallowRef<string[]>([]);
const lastAutoLocationKey = ref("");
const hostname = typeof window === "undefined" ? "" : window.location.hostname;
const showBottomMapOverlay = useMediaQuery("(max-width: 1023px)");
const mapSettings = reactive({
	location: resolveInitialMapLocation(props.visibleProducts),
	controls: []
});

const {
	mapOfferMode,
	hotelOffersByHotelId,
	loadingHotelIds,
	mapOfferLoading
} = useOffreMapHotelOffers({
	products: computed(() => props.visibleProducts),
	searchOptions: computed(() => props.searchOptions),
	requestedHotelIds
});

const mapPointsState = useOffreMapPointsState({
	visibleProductsSource: () => props.visibleProducts,
	hotelOffersByHotelIdSource: hotelOffersByHotelId,
	loadingHotelIdsSource: loadingHotelIds,
	mapOfferModeSource: mapOfferMode,
	pricingModeSource: () => props.pricingMode,
	hostnameSource: () => hostname,
	hotelSearchQuerySource: hotelSearchQuery
});

const {
	visibleMapPointsByHotelId,
	searchFilteredMapPoints,
	searchFilteredMapPointsByHotelId,
	searchFilteredHotelIds,
	hasBaseMapPoints
} = mapPointsState;

const {
	clusterSettings,
	detachedHotelId,
	activeHotelId,
	activeMapPoint,
	handleMarkerToggle,
	closeOverlay,
	selectPoint
} = useOffreMapSelection({
	map,
	desktop: () => !showBottomMapOverlay.value,
	mapPointsByHotelId: visibleMapPointsByHotelId,
	filteredMapPointsByHotelId: searchFilteredMapPointsByHotelId,
	filteredHotelIds: searchFilteredHotelIds,
	setLastAutoLocationKey(value) {
		lastAutoLocationKey.value = value;
	}
});

const detachedPoint = computed(() => !showBottomMapOverlay.value && activeMapPoint.value?.hotelId === detachedHotelId.value
	? activeMapPoint.value
	: null);
const clusteredPoints = computed(() => detachedPoint.value
	? searchFilteredMapPoints.value.filter(point => point.hotelId !== detachedPoint.value?.hotelId)
	: searchFilteredMapPoints.value);

const {activeMapOverlayModel} = useOffreMapOverlayState({
	activeMapPointSource: activeMapPoint,
	productReferenceSource: () => props.productReference,
	selectedDepartureNameSource: () => props.selectedDepartureName
});

function updatePopupPosition() {
	if (popupPositionFrame !== undefined || !popupContent.value) {
		return;
	}

	popupPositionFrame = requestAnimationFrame(() => {
		popupPositionFrame = undefined;
		const marker = popupContent.value?.closest(".ymaps3--popup-marker");
		const popup = popupContent.value?.closest<HTMLElement>(".ymaps3--popup-marker_container");
		if (!mapCanvas.value || !marker || !popup) {
			return;
		}

		const viewport = mapCanvas.value.getBoundingClientRect();
		const popupRect = popup.getBoundingClientRect();
		const position = resolveMapPopupPosition({
			anchor: marker.getBoundingClientRect(),
			viewport,
			popup: popupRect
		});
		if (position !== popupPosition.value) {
			popupPosition.value = position;
			updatePopupPosition();
			return;
		}

		// In diagonal positions the arrow is a separate element anchored to the marker.
		if (!position.includes(" ")) {
			popup.style.removeProperty("translate");
			return;
		}

		const currentShift = Number.parseFloat(popup.style.translate) || 0;
		const left = popupRect.left - currentShift;
		const shift = Math.max(0, viewport.left + 1 - left)
			- Math.max(0, left + popupRect.width - viewport.right + 1);
		if (Math.abs(shift - currentShift) >= 0.1) {
			popup.style.translate = `${shift}px`;
		}
	});
}

watch(() => activeMapPoint.value?.hotelId, () => {
	popupPosition.value = "top";
}, {flush: "sync"});
useResizeObserver([mapCanvas, popupContent], updatePopupPosition);
onBeforeUnmount(() => {
	if (popupPositionFrame !== undefined) {
		cancelAnimationFrame(popupPositionFrame);
	}
});
const popupMapListener = {onUpdate: updatePopupPosition};

watch(
	[searchFilteredMapPoints, activeHotelId, mapOfferMode],
	([points, nextActiveHotelId, offerMode]) => {
		const nextHotelIds = offerMode === "hotel"
			? resolveMapHotelOfferRequestIds(points, nextActiveHotelId)
			: [];

		if (nextHotelIds.join("|") !== requestedHotelIds.value.join("|")) {
			requestedHotelIds.value = nextHotelIds;
		}
	},
	{immediate: true}
);

useOffreMapLocation({
	ymapsInitialized,
	map,
	points: searchFilteredMapPoints,
	activeHotelId,
	lastAutoLocationKeySource: lastAutoLocationKey,
	mapSettings
});

onMounted(async () => {
	if (!YMAPS_API_KEY) {
		console.warn("OffreWidget: Yandex Maps API key is not configured");
		return;
	}

	try {
		mapInitError.value = false;
		await ensureYmapsInitialized(YMAPS_API_KEY);
		ymapsInitialized.value = true;
	} catch (error) {
		console.error("OffreWidget: failed to initialize Yandex Maps", error);
		mapInitError.value = true;
	}
});
</script>

<template>
	<section class="offre-map-view">
		<div
			v-if="!YMAPS_API_KEY"
			class="offre-map-view__state"
		>
			Карта временно недоступна
		</div>

		<div
			v-else-if="mapInitError"
			class="offre-map-view__state"
		>
			Не удалось загрузить карту
		</div>

		<div
			v-else-if="!ymapsInitialized"
			class="offre-map-view__state"
		>
			Загрузка карты...
		</div>

		<div
			v-else-if="!hasBaseMapPoints && !props.isLoadingBase"
			class="offre-map-view__state"
		>
			Для выбранных офферов нет координат отелей
		</div>

		<div
			v-else
			ref="mapCanvas"
			class="offre-map-view__canvas"
		>
			<OffreMapSidebar
				:points="searchFilteredMapPoints"
				:active-hotel-id="activeHotelId"
				:search-query="hotelSearchQuery"
				:map-offer-mode="mapOfferMode"
				:is-loading-base="Boolean(props.isLoadingBase)"
				:is-updating-prices="mapOfferLoading"
				@update:search-query="hotelSearchQuery = $event"
				@update:map-offer-mode="mapOfferMode = $event"
				@focus="selectPoint"
			/>

			<YandexMap
				v-model="map"
				:settings="mapSettings"
				class="offre-map-view__map"
			>
				<YandexMapDefaultSchemeLayer/>
				<YandexMapDefaultFeaturesLayer/>
				<YandexMapControls :settings="{ position: 'right' }">
					<YandexMapZoomControl/>
				</YandexMapControls>

				<YandexMapListener v-if="activeMapOverlayModel && !showBottomMapOverlay" :settings="popupMapListener"/>

				<YandexMapPopupMarker
					v-if="activeMapOverlayModel && !showBottomMapOverlay"
					:key="`overlay-${activeMapOverlayModel.point.key}`"
					:settings="{
						coordinates: [activeMapOverlayModel.point.longitude, activeMapOverlayModel.point.latitude],
						position: popupPosition,
						offset: resolveMapPopupOffset(popupPosition),
						zIndex: 1101
					}"
				>
					<div ref="popupContent" @click.stop>
						<OffreMapOverlayCard
							:model="activeMapOverlayModel"
							@close="closeOverlay"
						/>
					</div>
				</YandexMapPopupMarker>

				<YandexMapClusterer
					:settings="clusterSettings"
					:grid-size="90"
					zoom-on-cluster-click
				>
					<template #cluster="{ length, clusterer }">
						<OffreMapClusterBadge
							:count="length"
							:min-price="getMapClusterPriceRange(clusterer.features).min"
							:max-price="getMapClusterPriceRange(clusterer.features).max"
						/>
					</template>

					<YandexMapMarker
						v-for="point in clusteredPoints"
						:key="point.key"
						:settings="{ coordinates: [point.longitude, point.latitude], zIndex: activeHotelId === point.hotelId ? 1100 : 1, properties: { hotelId: point.hotelId, currentPriceValue: point.currentPriceValue } }"
					>
						<OffreMapMarker
							:hotel-id="point.hotelId"
							:hotel-name="point.hotelName"
							@click.stop="handleMarkerToggle(point.hotelId)"
							:price-label="point.currentPriceLabel"
							:is-family-club="point.isFamilyClub"
							:is-elite-hotel="point.isEliteHotel"
							:is-open="activeHotelId === point.hotelId"
							:is-loading="point.isLoadingPrice"
						/>
					</YandexMapMarker>
				</YandexMapClusterer>
				<YandexMapMarker
					v-if="detachedPoint"
					:settings="{ coordinates: [detachedPoint.longitude, detachedPoint.latitude], zIndex: 1100 }"
				>
					<OffreMapMarker
						:hotel-id="detachedPoint.hotelId"
						:hotel-name="detachedPoint.hotelName"
						:is-family-club="detachedPoint.isFamilyClub"
						:is-elite-hotel="detachedPoint.isEliteHotel"
						is-open
						@click.stop="closeOverlay"
					/>
				</YandexMapMarker>
			</YandexMap>

			<div
				v-if="activeMapOverlayModel && showBottomMapOverlay"
				class="offre-map-view__bottom-overlay"
			>
				<OffreMapOverlayCard
					:model="activeMapOverlayModel"
					mobile
					@close="closeOverlay"
				/>
			</div>
		</div>
	</section>
</template>

<style scoped src="./OffreMapView.scss" lang="scss"></style>
