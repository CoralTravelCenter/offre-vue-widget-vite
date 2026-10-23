<script setup lang="ts">
import OffreResultsStateNotice from "@/offre/components/results/OffreResultsStateNotice/OffreResultsStateNotice.vue";

interface ResultsStateDescriptor {
  title: string;
  description: string;
  modifierClass: string;
}

const props = defineProps<{
  state: ResultsStateDescriptor;
  productsCount: number;
  productsError: boolean;
  hotelsInfoError: boolean;
  departuresError: boolean;
  productsPartial: boolean;
  noMatchedProducts: boolean;
}>();
</script>

<template>
  <div
    v-if="props.productsError && props.productsCount === 0"
    :class="['offre-widget__state', props.state.modifierClass]"
  >
    <OffreResultsStateNotice
      :title="props.state.title"
      :description="props.state.description"
      variant="error"
    />
  </div>

  <div
    v-else-if="props.hotelsInfoError && props.productsCount === 0"
    class="offre-widget__state offre-widget__state--error"
  >
    <OffreResultsStateNotice
      title="Упс! Что-то пошло не так."
      description="Не удалось загрузить данные по отелям, попробуйте зайти позже"
      variant="error"
    />
  </div>

  <div
    v-else-if="props.departuresError && props.productsCount === 0"
    class="offre-widget__state offre-widget__state--error"
  >
    <OffreResultsStateNotice
      title="Упс! Что-то пошло не так."
      description="Не удалось загрузить города вылета, попробуйте зайти позже"
      variant="error"
    />
  </div>

  <div
    v-else-if="props.productsPartial && props.productsCount === 0"
    :class="['offre-widget__state', props.state.modifierClass]"
  >
    <OffreResultsStateNotice
      :title="props.state.title"
      :description="props.state.description"
      variant="warning"
    />
  </div>

  <div
    v-else-if="props.noMatchedProducts && props.productsCount === 0"
    :class="['offre-widget__state', props.state.modifierClass]"
  >
    <OffreResultsStateNotice
      :title="props.state.title"
      :description="props.state.description"
      variant="warning"
    />
  </div>

  <slot v-else />
</template>
