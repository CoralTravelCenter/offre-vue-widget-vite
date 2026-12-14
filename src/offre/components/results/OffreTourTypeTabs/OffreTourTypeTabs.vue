<script setup lang="ts">
import { computed, inject } from "vue";
import { offrePortalTargetKey } from "@/lib/offre-portal-target";
import type { OffreTourType } from "@/offre/types";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const widgetHost = inject(offrePortalTargetKey, null);
const packageLabel = widgetHost?.classList.contains("offre-theme--sunmar")
  ? "Тур с перелетом"
  : "Пакетный тур";

const modelValue = defineModel<OffreTourType>({ required: true });

const props = withDefaults(defineProps<{
  isHotelOnly?: boolean;
  disabled?: boolean;
  size?: "default" | "compact";
}>(), {
  isHotelOnly: false,
  disabled: false,
  size: "default"
});

const selectedValue = computed({
  get() {
    return props.isHotelOnly ? "hotel" : modelValue.value;
  },
  set(value) {
    if (props.disabled || (value !== "package" && value !== "hotel")) {
      return;
    }

    modelValue.value = value;
  }
});

const itemStateClass = "h-[calc(100%-1px)] gap-1.5 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none data-[state=on]:shadow-sm";

const isCompact = computed(() => props.size === "compact");

function getRootClass() {
  return [
    "offre-tour-type-tabs",
    isCompact.value ? "offre-tour-type-tabs--compact" : "offre-tour-type-tabs--default"
  ];
}

function getTriggerSizeClass() {
  return isCompact.value
    ? "offre-tour-type-tabs__trigger--compact"
    : "offre-tour-type-tabs__trigger--default";
}

function getPackageTriggerClass() {
  return [
    "offre-tour-type-tabs__trigger",
    "offre-tour-type-tabs__trigger--package",
    getTriggerSizeClass()
  ];
}

function getHotelTriggerClass() {
  return [
    "offre-tour-type-tabs__trigger",
    "offre-tour-type-tabs__trigger--hotel",
    props.isHotelOnly
      ? "offre-tour-type-tabs__trigger--single"
      : "offre-tour-type-tabs__trigger--paired",
    getTriggerSizeClass()
  ];
}
</script>

<template>
  <div class="flex flex-col gap-2" :class="getRootClass()">
    <ToggleGroup
      v-model="selectedValue"
      type="single"
      orientation="horizontal"
      :disabled="disabled"
      aria-label="Тип тура"
      class="offre-tour-type-tabs__list h-9 items-center justify-center rounded-lg"
    >
      <ToggleGroupItem
        v-if="!isHotelOnly"
        value="package"
        data-button-tone="ghost"
        :class="[itemStateClass, getPackageTriggerClass()]"
      >
        {{ packageLabel }}
      </ToggleGroupItem>

      <ToggleGroupItem
        value="hotel"
        data-button-tone="ghost"
        :class="[itemStateClass, getHotelTriggerClass()]"
      >
        Только отель
      </ToggleGroupItem>
    </ToggleGroup>
  </div>
</template>

<style scoped src="./OffreTourTypeTabs.scss" lang="scss"></style>
