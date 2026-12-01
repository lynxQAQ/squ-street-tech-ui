<script setup lang="ts">
import type { StContourOptions } from '../shared/contour'
import type { StOptionVariant } from './types'
import { Primitive } from 'reka-ui'
import { computed } from 'vue'
import { surface_contour } from '../shared/contour'
import { surface_print } from '../shared/surface-options'
import './option.css'

const props = withDefaults(defineProps<{
  variant?: StOptionVariant
  tone?: 'default' | 'danger'
  asChild?: boolean
  highlighted?: boolean
  disabled?: boolean
  contour?: StContourOptions
  showDots?: boolean
  showStripes?: boolean
}>(), { variant: 'diagonal-block', showDots: undefined })
const selected = defineModel<boolean>('selected', { default: false })
const contour_style = computed(() => {
  if (!props.contour?.intensity)
    return
  return { '--row-custom-shape': surface_contour(props.contour).profile }
})

function toggle() {
  selected.value = !selected.value
}
</script>

<template>
  <Primitive
    :key="asChild ? 'child' : 'button'"
    as="button" :as-child="asChild" class="st-option" :class="{ 'st-option--button': !asChild }"
    :data-item-variant="variant" :data-tone="tone" :data-print="surface_print(showDots ?? variant === 'dot-texture', showStripes)"
    :data-option-selected="selected || undefined" :data-option-highlighted="highlighted || undefined"
    :style="contour_style" :disabled="disabled || undefined"
    v-bind="asChild ? {} : { 'type': 'button', 'aria-pressed': selected, 'onClick': toggle }"
  >
    <slot />
  </Primitive>
</template>
