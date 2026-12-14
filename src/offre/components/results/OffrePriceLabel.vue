<script setup lang="ts">
import {RussianRubleIcon} from "lucide-vue-next";

defineProps<{label: string}>();
</script>

<template>
	<template v-if="label.endsWith('₽')">
		{{ label.slice(0, -1) }}<span class="offre-ruble">
			<span class="offre-ruble__text">₽</span>
			<RussianRubleIcon class="offre-ruble__icon" :stroke-width="2.8" aria-hidden="true"/>
		</span>
	</template>
	<template v-else>{{ label }}</template>
</template>

<style>
.offre-widget-host .offre-ruble > svg.offre-ruble__icon {
	display: none;
}

.offre-theme--sunmar .offre-ruble {
	position: relative;
}

.offre-theme--sunmar .offre-ruble__text {
	font-family: Arial, sans-serif;
	color: transparent;
}

.offre-widget-host.offre-theme--sunmar .offre-ruble > svg.offre-ruble__icon {
	display: block;
	position: absolute;
	left: 50%;
	top: 50%;
	width: 0.7lh;
	height: 0.7lh;
	max-width: none;
	transform: translate(-50%, -50%);
}
</style>
