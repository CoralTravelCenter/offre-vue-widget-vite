<script setup lang="ts">
import OffrePriceLabel from "@/offre/components/results/OffrePriceLabel.vue";
interface Props {
	count: number;
	minPrice?: string;
	maxPrice?: string;
}

withDefaults(defineProps<Props>(), {
	minPrice: "",
	maxPrice: ""
});
</script>

<template>
	<div class="offre-map-cluster-badge">
		<div class="offre-map-cluster-badge__count">
			{{ count }}
		</div>

		<div
			v-if="minPrice || maxPrice"
			class="offre-map-cluster-badge__price-range"
		>
			<span
				v-if="minPrice"
				class="offre-map-cluster-badge__price-line"
			>
				от <span class="offre-map-cluster-badge__price"><OffrePriceLabel :label="minPrice"/></span>
			</span>
			<span
				v-if="maxPrice"
				class="offre-map-cluster-badge__price-line"
			>
				до <span class="offre-map-cluster-badge__price"><OffrePriceLabel :label="maxPrice"/></span>
			</span>
		</div>
	</div>
</template>

<style scoped src="./OffreMapClusterBadge.scss" lang="scss"></style>
