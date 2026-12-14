<script setup lang="ts">
import OffrePriceLabel from "@/offre/components/results/OffrePriceLabel.vue";
import {useDebounceFn} from "@vueuse/core";
import {MapPinIcon} from "lucide-vue-next";
import {ref, watch} from "vue";
import OffreTourTypeTabs from "@/offre/components/results/OffreTourTypeTabs/OffreTourTypeTabs.vue";
import type {OffreMapDisplayPoint} from "@/offre/lib/offre-map";
import {ScrollArea} from "@/components/ui/scroll-area";
import {Skeleton} from "@/components/ui/skeleton";

interface Props {
	points: OffreMapDisplayPoint[];
	activeHotelId: string | null;
	searchQuery: string;
	mapOfferMode: "package" | "hotel";
	isLoadingBase?: boolean;
	isUpdatingPrices?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
	activeHotelId: null,
	isLoadingBase: false,
	isUpdatingPrices: false
});

const emit = defineEmits<{
	"update:searchQuery": [value: string];
	"update:mapOfferMode": [value: "package" | "hotel"];
	focus: [hotelId: string];
}>();

const localSearchQuery = ref(props.searchQuery);

watch(() => props.searchQuery, (nextValue) => {
	if (nextValue !== localSearchQuery.value) {
		localSearchQuery.value = nextValue;
	}
});

const emitSearchQuery = useDebounceFn((value: string) => {
	emit("update:searchQuery", value);
}, 250);

function handleSearchInput(event: Event) {
	const nextValue = (event.target as HTMLInputElement).value;
	localSearchQuery.value = nextValue;
	emitSearchQuery(nextValue);
}

function getSidebarItemClass(hotelId: string) {
	return [
		"offre-map-sidebar__item",
		props.activeHotelId === hotelId
			? "offre-map-sidebar__item--active"
			: "offre-map-sidebar__item--default"
	];
}
</script>

<template>
	<aside class="offre-map-sidebar">
		<div class="offre-map-sidebar__top">
			<Skeleton
				v-if="props.isLoadingBase"
				class="offre-map-sidebar__tabs-skeleton"
				aria-hidden="true"
			/>
			<OffreTourTypeTabs
				v-else
				:model-value="mapOfferMode"
				class="offre-map-sidebar__offer-mode"
				size="compact"
				@update:model-value="emit('update:mapOfferMode', $event)"
			/>

			<Skeleton
				v-if="props.isLoadingBase"
				class="offre-map-sidebar__search-skeleton rounded-lg"
				aria-hidden="true"
			/>
			<label
				v-else
				class="offre-map-sidebar__search"
			>
				<span class="offre-map-sidebar__search-shell rounded-lg">
					<input
						:value="localSearchQuery"
						type="text"
						placeholder="Поиск отеля"
						class="offre-map-sidebar__search-input"
						@input="handleSearchInput"
					>
				</span>
			</label>
		</div>

		<ScrollArea class="offre-map-sidebar__list">
			<div class="offre-map-sidebar__list-content">
				<template v-if="props.isLoadingBase">
					<div
						v-for="index in 4"
						:key="`sidebar-skeleton-${index}`"
						class="offre-map-sidebar__skeleton-item"
						aria-hidden="true"
					>
						<Skeleton class="offre-map-sidebar__skeleton-media"/>
						<div class="offre-map-sidebar__skeleton-body">
							<Skeleton class="offre-map-sidebar__skeleton-meta"/>
							<div class="offre-map-sidebar__skeleton-title-group">
								<Skeleton class="offre-map-sidebar__skeleton-title offre-map-sidebar__skeleton-title--primary"/>
								<Skeleton class="offre-map-sidebar__skeleton-title offre-map-sidebar__skeleton-title--secondary"/>
							</div>
							<Skeleton class="offre-map-sidebar__skeleton-price"/>
						</div>
					</div>
				</template>

				<button
					v-for="point in points"
					v-else
					:key="`list-${point.key}`"
					type="button"
					data-button-tone="pale"
					:data-button-selected="props.activeHotelId === point.hotelId"
					:class="getSidebarItemClass(point.hotelId)"
					@click="emit('focus', point.hotelId)"
				>
					<div
						v-if="point.imageUrl"
						class="offre-map-sidebar__item-media"
					>
						<img
							:src="point.imageUrl"
							:alt="point.hotelName"
							class="offre-map-sidebar__item-image"
						>
					</div>

					<div class="offre-map-sidebar__item-body">
						<div
							v-if="point.locationLabel"
							class="offre-map-sidebar__item-location"
						>
							<MapPinIcon class="offre-map-sidebar__item-location-icon" aria-hidden="true"/>
							<span class="truncate">{{ point.locationLabel }}</span>
						</div>
						<div class="offre-map-sidebar__item-title">
							{{ point.hotelName }}
						</div>
						<div
							v-if="point.isLoadingPrice"
							class="offre-map-sidebar__item-price-shell"
						>
							<Skeleton class="offre-map-sidebar__skeleton-price offre-map-sidebar__skeleton-price--inline"/>
						</div>
						<div
							v-else-if="point.currentPriceLabel"
							class="offre-map-sidebar__item-price"
						>
							<OffrePriceLabel :label="point.currentPriceLabel"/>
						</div>
						<div
							v-else-if="point.hasNoHotelOffer"
							class="offre-map-sidebar__item-location"
						>
							Нет предложений
						</div>
					</div>
				</button>

				<div
					v-if="!props.isLoadingBase && !points.length"
					class="offre-map-sidebar__empty"
				>
					Ничего не найдено
				</div>
			</div>
		</ScrollArea>
	</aside>
</template>

<style scoped src="./OffreMapSidebar.scss" lang="scss"></style>
