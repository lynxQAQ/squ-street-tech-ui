<script setup lang="ts">
import type { DropdownMenuCheckboxItemEmits, DropdownMenuItemProps } from 'reka-ui'
import type { StOptionVariant } from '../street-tech-option'
import { reactiveOmit } from '@vueuse/core'
import { DropdownMenuCheckboxItem, DropdownMenuItem, useForwardPropsEmits } from 'reka-ui'
import { inject } from 'vue'
import { default_menu_item_variant, menu_item_variant } from '../shared/menu-item-variant'
import { StOption } from '../street-tech-option'

const props = withDefaults(defineProps<DropdownMenuItemProps & {
  modelValue?: boolean
  tone?: 'default' | 'danger'
  variant?: StOptionVariant
}>(), { modelValue: undefined })
const emit = defineEmits<DropdownMenuCheckboxItemEmits>()
const inherited_variant = inject(menu_item_variant, undefined)
const forwarded = useForwardPropsEmits(reactiveOmit(props, 'tone', 'variant'), emit)
</script>

<template>
  <StOption as-child :tone="tone" :variant="variant ?? inherited_variant ?? default_menu_item_variant">
    <component
      :is="modelValue === undefined ? DropdownMenuItem : DropdownMenuCheckboxItem"
      v-bind="forwarded" class="st-menu__item"
      :class="{ 'st-menu__item--checkable': modelValue !== undefined && !asChild }"
    >
      <slot :checked="modelValue" />
      <span v-if="modelValue && !asChild" aria-hidden="true" class="st-menu__check" />
    </component>
  </StOption>
</template>
