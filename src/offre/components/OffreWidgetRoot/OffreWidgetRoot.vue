<script setup lang="ts">
import {LoaderCircle} from "lucide-vue-next";
import {ref} from "vue";
import OffreControls from "@/offre/components/OffreControls/OffreControls.vue";
import ViewModeSwitch from "@/offre/components/ViewModeSwitch/ViewModeSwitch.vue";
import RegionTabsNav from "@/offre/components/RegionTabsNav/RegionTabsNav.vue";
import OffreOffersList from "@/offre/components/results/OffreOffersList/OffreOffersList.vue";
import OffreOffersListSkeleton from "@/offre/components/results/OffreOffersListSkeleton/OffreOffersListSkeleton.vue";
import OffreMapView from "@/offre/components/results/OffreMapView/OffreMapView.vue";
import OffreResultsStateBoundary from "@/offre/components/results/OffreResultsStateBoundary/OffreResultsStateBoundary.vue";
import {useOffreWidgetController} from "@/offre/composables/useOffreWidgetController";
import {Button} from "@/components/ui/button";
import {
	type NormalizedOffreWidgetOptions,
	type NormalizedWidgetHotelDescriptor
} from "@/offre/lib/payload";
import type {BrandDefinition, BrandKey} from "@/brands/types";

interface OffreWidgetRootProps {
	instanceId: string;
	brandKey: BrandKey;
	brandDefinition: BrandDefinition;
	options: NormalizedOffreWidgetOptions;
	hotelsList: NormalizedWidgetHotelDescriptor[];
}

const props = defineProps<OffreWidgetRootProps>();
const widgetRootRef = ref<HTMLElement | null>(null);
const {
	activeRegionId,
	departures,
	departuresError,
	hotelsInfoError,
	departuresLoading,
	regionTabs,
	regionsLoading,
	selectedDeparture,
	selectedDepartureId,
	selectedTimeframe,
	timeframeOptions,
	setActiveRegion,
	defaultGuests,
	selectedGuests,
	effectiveSearchOptions,
	handleGuestsApply,
	handleGuestsReset,
	viewMode,
	hotelRuntimeById,
	productsPartial,
	loadMorePending,
	regionProductsSource,
	mapProductsSource,
	productReferenceSource,
	effectiveProductsError,
	effectiveNoMatchedProducts,
	totalProducts,
	canLoadMore,
	paginatedProducts,
	tourTypeByHotelId,
	setHotelTourType,
	loadMoreIssueMessage,
	pageSize,
	loadMoreSkeletonItems,
	loadMoreButtonLabel,
	handleLoadMore,
	navigationTop,
	navigationRef,
	navigationFloating,
	hasActivatedMapView,
	mapViewKey,
	productsListState,
	mapProductsState,
	showRegionSkeleton,
	showMapSkeleton
} = useOffreWidgetController({
	instanceIdSource: () => props.instanceId,
	brandKeySource: () => props.brandKey,
	optionsSource: () => props.options,
	hotelsListSource: () => props.hotelsList,
	widgetRootRef
});
</script>

<template>
	<div
			ref="widgetRootRef"
			class="offre-widget offre-vue"
			:data-offre-widget-instance="instanceId"
	>
		<div
				ref="navigationRef"
				:style="{ top: navigationTop + 'px' }"
				class="offre-widget__navigation"
				:class="{ sticked: navigationFloating }"
		>
			<RegionTabsNav
					:model-value="activeRegionId"
					:isLoading="regionsLoading"
					:tabs="regionTabs"
					class="offre-widget__tabs"
					@update:model-value="setActiveRegion"
			/>
			<OffreControls
					v-model:selected-departure-id="selectedDepartureId"
					v-model:selected-timeframe="selectedTimeframe"
				:adults-count="selectedGuests.adultsCount"
				:children-ages="selectedGuests.childrenAges"
				:default-adults-count="defaultGuests.adultsCount"
				:default-children-ages="defaultGuests.childrenAges"
				:departures="departures"
					:departures-loading="departuresLoading"
					:timeframe-options="timeframeOptions"
					:timeframes-loading="regionsLoading"
					@apply-guests="handleGuestsApply"
					@reset-guests="handleGuestsReset"
			/>
			<ViewModeSwitch v-model="viewMode"/>
		</div>

		<div
				v-show="viewMode === 'list'"
				class="offre-widget__results offre-widget__results--list"
		>
			<div
				v-if="showRegionSkeleton"
				:class="['offre-widget__state', productsListState.modifierClass]"
			>
				<OffreOffersListSkeleton :items="pageSize"/>
			</div>

				<OffreResultsStateBoundary
					v-else
					:state="productsListState"
					:products-count="regionProductsSource.length"
					:products-error="effectiveProductsError"
					:hotels-info-error="hotelsInfoError"
					:departures-error="departuresError"
					:products-partial="productsPartial"
					:no-matched-products="effectiveNoMatchedProducts"
				>
				<template v-if="regionProductsSource.length > 0">
				<div
						v-if="productsListState.partialMessage"
						class="offre-widget__state offre-widget__state--warning"
				>
					{{ productsListState.partialMessage }}
				</div>

				<div
						v-if="loadMoreIssueMessage"
						class="offre-widget__state offre-widget__state--warning"
				>
					{{ loadMoreIssueMessage }}
				</div>

				<OffreOffersList
						:instance-id="instanceId"
						:products="paginatedProducts"
						:product-reference="productReferenceSource"
						:selected-departure-name="selectedDeparture?.name ?? ''"
						:pricing-mode="effectiveSearchOptions.pricing"
						:search-options="effectiveSearchOptions"
						:brand-key="brandKey"
						:hotel-runtime-by-id="hotelRuntimeById"
						:tour-type-by-hotel-id="tourTypeByHotelId"
						@update-tour-type="setHotelTourType"
				/>

				<OffreOffersListSkeleton
						v-if="loadMoreSkeletonItems > 0"
						:items="loadMoreSkeletonItems"
						class="offre-widget__load-more-skeleton"
				/>

				<div
					v-if="canLoadMore || loadMoreSkeletonItems > 0"
					class="offre-widget__load-more-shell"
				>
					<div
						class="offre-widget__load-more-panel"
					>
						<div class="offre-widget__load-more-meta">
							Показано {{ paginatedProducts.length }} из {{ totalProducts }}
						</div>

						<Button
								type="button"
								variant="default"
								size="brand"
								class="offre-widget__load-more-button min-w-[180px] disabled:opacity-100"
								:disabled="loadMorePending"
								@click="handleLoadMore"
						>
							<LoaderCircle
								v-if="loadMorePending"
								data-icon="inline-start"
								class="animate-spin"
							/>
						{{ loadMoreButtonLabel }}
					</Button>
					</div>
				</div>
				</template>
				</OffreResultsStateBoundary>
		</div>

		<div
				v-if="hasActivatedMapView"
				v-show="viewMode === 'map'"
				class="offre-widget__results offre-widget__results--map"
		>
				<OffreResultsStateBoundary
					:state="mapProductsState"
					:products-count="mapProductsSource.length"
					:products-error="effectiveProductsError"
					:hotels-info-error="hotelsInfoError"
					:departures-error="departuresError"
					:products-partial="productsPartial"
					:no-matched-products="effectiveNoMatchedProducts"
				>
				<div
					v-if="mapProductsState.partialMessage"
					class="offre-widget__state offre-widget__state--warning"
				>
					{{ mapProductsState.partialMessage }}
				</div>

				<OffreMapView
					:key="mapViewKey"
					:visible-products="mapProductsSource"
					:is-loading-base="showMapSkeleton"
					:pricing-mode="effectiveSearchOptions.pricing"
					:search-options="effectiveSearchOptions"
					:product-reference="productReferenceSource"
					:selected-departure-name="selectedDeparture?.name ?? ''"
				/>
				</OffreResultsStateBoundary>
		</div>
	</div>
</template>

<style scoped src="./OffreWidgetRoot.scss" lang="scss"></style>
