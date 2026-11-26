<script setup lang="ts">
import type { PrimitiveProps } from "reka-ui"
import type { HTMLAttributes } from "vue"
import { reactiveOmit } from "@vueuse/core"
import { Primitive } from "reka-ui"
import { cn } from '@/lib/utils'
import { badgeBaseClass, badgeVariantClasses } from "."

const props = defineProps<PrimitiveProps & {
  variant?: keyof typeof badgeVariantClasses | null
  class?: HTMLAttributes["class"]
}>()

const delegatedProps = reactiveOmit(props, "class")
</script>

<template>
  <Primitive
    data-slot="badge"
    :class="cn(
      badgeBaseClass,
      variant !== null && badgeVariantClasses[variant || 'default'],
      props.class,
    )"
    v-bind="delegatedProps"
  >
    <slot />
  </Primitive>
</template>
