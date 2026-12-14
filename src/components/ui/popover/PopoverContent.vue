<script setup lang="ts">
import type {PopoverContentEmits, PopoverContentProps} from "reka-ui"
import {PopoverContent, PopoverPortal, useForwardPropsEmits,} from "reka-ui"
import type {HTMLAttributes} from "vue"
import {inject} from "vue"
import {reactiveOmit} from "@vueuse/core"
import {offrePortalTargetKey} from "@/lib/offre-portal-target";
import {cn} from '@/lib/utils'

defineOptions({
	inheritAttrs: false,
})

const props = withDefaults(
		defineProps<PopoverContentProps & { class?: HTMLAttributes["class"], size?: "default" | "brand" }>(),
		{
			align: "center",
			sideOffset: 4,
			size: "default",
		},
)
const emits = defineEmits<PopoverContentEmits>()

const delegatedProps = reactiveOmit(props, "class")

const forwarded = useForwardPropsEmits(delegatedProps, emits)
const portalTarget = inject(offrePortalTargetKey, null)
</script>

<template>
	<PopoverPortal :to="portalTarget ?? 'body'">
		<PopoverContent
				data-slot="popover-content"
				v-bind="{ ...$attrs, ...forwarded }"
				:class="
        cn(
          'bg-popover text-popover-foreground offre-dropdown z-50 origin-(--reka-popover-content-transform-origin) outline-hidden',
          props.size === 'default' && 'w-72 rounded-md border p-4 shadow-md',
          props.size === 'brand' && 'w-auto rounded-none border-0 p-0',
          props.class,
        )
      "
		>
			<slot/>
		</PopoverContent>
	</PopoverPortal>
</template>
