<script setup lang="ts">
import {Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {computed} from "vue";

interface OffreControlSelectOption {
	value: string;
	label: string;
	triggerLabel?: string;
}

interface Props {
	options: OffreControlSelectOption[];
	label: string;
	disabled?: boolean;
	placeholder?: string;
}

const modelValue = defineModel<string>({required: true});

const props = withDefaults(defineProps<Props>(), {
	disabled: false,
	placeholder: ""
});

const selectedOption = computed(() => {
	const normalizedModelValue = String(modelValue.value ?? "");

	return props.options.find((option) => String(option.value) === normalizedModelValue) ?? null;
});

const triggerLabel = computed(() => {
	const explicitLabel = selectedOption.value?.triggerLabel
		?? selectedOption.value?.label
		?? String(modelValue.value ?? "").trim();

	return explicitLabel || props.placeholder;
});
</script>

<template>
	<div
		class="offre-control-select"
		:class="props.disabled ? 'offre-control-select--disabled' : 'offre-control-select--enabled'"
	>
		<Select v-model="modelValue" :disabled="props.disabled">
			<SelectTrigger
					size="brand"
					:aria-label="triggerLabel ? `${props.label}: ${triggerLabel}` : props.label"
					class="offre-control-select__trigger"
			>
				<span class="offre-control-select__value min-w-0 flex-auto truncate">
					{{ triggerLabel }}
				</span>
				<SelectValue
					:placeholder="props.placeholder"
					class="sr-only"
					aria-hidden="true"
				/>
			</SelectTrigger>

			<SelectContent
					variant="brand"
					class="offre-control-select__content"
			>
				<SelectGroup class="flex flex-col gap-1">
					<SelectItem
							v-for="option in props.options"
							:key="option.value"
							:value="option.value"
							:text-value="option.label"
							variant="brand"
							class="offre-control-select__item"
					>
						{{ option.label }}
					</SelectItem>
				</SelectGroup>
			</SelectContent>
		</Select>
	</div>
</template>

<style scoped src="./OffreControlSelect.scss" lang="scss"></style>
