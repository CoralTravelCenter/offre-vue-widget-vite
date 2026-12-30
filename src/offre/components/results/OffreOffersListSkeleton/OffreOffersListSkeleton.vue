<script setup lang="ts">
import OffreOfferCardSkeleton from "@/offre/components/results/OffreOfferCardSkeleton/OffreOfferCardSkeleton.vue";

interface Props {
	items: number;
}

defineProps<Props>();
</script>

<template>
	<div class="offre-offers-list-skeleton" aria-hidden="true">
		<OffreOfferCardSkeleton
			v-for="index in items"
			:key="index"
			class="offre-offers-list-skeleton__item"
		/>
	</div>
</template>

<style scoped src="./OffreOffersListSkeleton.scss" lang="scss"></style>
