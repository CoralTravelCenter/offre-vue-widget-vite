<script setup lang="ts">
import { computed } from "vue";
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

const notice = computed(() => {
  if (props.productsCount !== 0) return null;
  if (props.productsError) return { ...props.state, variant: "error" as const };

  if (props.hotelsInfoError || props.departuresError) {
    return {
      title: "Упс! Что-то пошло не так.",
      description: props.hotelsInfoError
        ? "Не удалось загрузить данные по отелям, попробуйте зайти позже"
        : "Не удалось загрузить города вылета, попробуйте зайти позже",
      modifierClass: "offre-widget__state--error",
      variant: "error" as const
    };
  }

  return props.productsPartial || props.noMatchedProducts
    ? { ...props.state, variant: "warning" as const }
    : null;
});
</script>

<template>
  <div v-if="notice" :class="['offre-widget__state', notice.modifierClass]">
    <OffreResultsStateNotice
      :title="notice.title"
      :description="notice.description"
      :variant="notice.variant"
    />
  </div>
  <slot v-else />
</template>
