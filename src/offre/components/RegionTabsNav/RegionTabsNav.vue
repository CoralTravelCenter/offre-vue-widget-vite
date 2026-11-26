<script setup lang="ts">
import {ToggleGroup, ToggleGroupItem} from "@/components/ui/toggle-group";
import RegionTabsNavSkeleton from "@/offre/components/RegionTabsNavSkeleton/RegionTabsNavSkeleton.vue";
import type {RegionTabItem} from "@/offre/types";
import {computed, ref, watch} from "vue";

interface Props {
	tabs: RegionTabItem[];
	isLoading?: boolean;
	ariaLabel?: string;
}

const modelValue = defineModel<string>({required: true});

const props = withDefaults(defineProps<Props>(), {
	tabs: () => [],
	isLoading: false,
	ariaLabel: "Регионы"
});

const visibleTabs = computed(() => props.tabs.filter((tab) => !tab.disabled));
const availableTabIds = computed(() => visibleTabs.value.map((tab) => tab.id));

const rootRef = ref<HTMLElement | null>(null);
const hasInitialScrollSync = ref(false);

function selectRegion(value: unknown) {
	if (typeof value === "string" && availableTabIds.value.includes(value)) {
		modelValue.value = value;
	}
}

function scrollToValue(root: HTMLElement, value: string) {
	const container = root.querySelector("[data-slot='toggle-group']");
	const activeItem = Array.from(container?.children ?? []).find((element) => {
		return element instanceof HTMLElement && element.dataset.regionId === value;
	});

	if (activeItem instanceof HTMLElement) {
		activeItem.scrollIntoView({
			behavior: hasInitialScrollSync.value ? "smooth" : "auto",
			inline: "start",
			block: "nearest"
		});
		hasInitialScrollSync.value = true;
	}
}

function getTabClass(tabId: string) {
	const isSelected = tabId === modelValue.value;

	return [
		"region-tabs-nav__item",
		isSelected ? "region-tabs-nav__item--selected selected" : "region-tabs-nav__item--default"
	];
}

watch(
	[rootRef, modelValue, availableTabIds],
	([root, value, tabIds]) => {
		if (root && value && tabIds.includes(value)) {
			scrollToValue(root, value);
		}
	},
	{flush: "post"}
);
</script>

<template>
	<RegionTabsNavSkeleton v-if="isLoading"/>
	<div v-else ref="rootRef" class="region-tabs-nav region-select">
		<div class="region-tabs-nav__tabs flex flex-col gap-2">
			<ToggleGroup
				:model-value="modelValue"
				type="single"
				orientation="horizontal"
				:aria-label="ariaLabel"
				data-slot="toggle-group"
				class="region-tabs-nav__list offre-scroll-no-bar offre-scroll-snap-x"
				@update:model-value="selectRegion"
			>
				<ToggleGroupItem
					v-for="tab in visibleTabs"
					:key="tab.id"
					:value="tab.id"
					:data-region-id="tab.id"
					data-button-tone="ghost"
					class="inline-flex h-[calc(100%-1px)] items-center justify-center gap-1.5 whitespace-nowrap font-normal focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring data-[state=on]:shadow-sm"
					:class="getTabClass(tab.id)"
				>
					{{ tab.label }}
				</ToggleGroupItem>
			</ToggleGroup>
		</div>
	</div>
</template>

<style scoped src="./RegionTabsNav.scss" lang="scss"></style>
