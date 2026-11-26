<script setup lang="ts">
import type { PrimitiveProps } from "reka-ui"
import type { HTMLAttributes } from "vue"
import { Primitive } from "reka-ui"
import { cn } from '@/lib/utils'
import { buttonBaseClass, buttonVariantClasses, buttonVariantTones, buttonSizeClasses } from "."

interface Props extends PrimitiveProps {
  variant?: keyof typeof buttonVariantClasses | null
  size?: keyof typeof buttonSizeClasses | null
  class?: HTMLAttributes["class"]
}

const props = withDefaults(defineProps<Props>(), {
  as: "button",
})
</script>

<template>
  <Primitive
    data-slot="button"
    :data-variant="variant"
    :data-button-tone="variant !== null ? buttonVariantTones[variant || 'default'] : undefined"
    :data-size="size"
    :as="as"
    :as-child="asChild"
    :class="cn(
      buttonBaseClass,
      variant !== null && buttonVariantClasses[variant || 'default'],
      size !== null && buttonSizeClasses[size || 'default'],
      props.class,
    )"
  >
    <slot />
  </Primitive>
</template>

<style scoped>
.offre-button--brand-outline {
	border: 1px solid var(--brand-control-border);
	border-radius: var(--brand-radius-button);
	background: var(--brand-card);
	color: var(--brand-foreground);
}

.offre-button--brand-outline:hover {
	border-color: var(--brand-primary);
	background: var(--brand-card);
	color: var(--brand-primary);
}
</style>
