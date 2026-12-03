<script setup lang="ts">
import type { SliderRootProps } from 'reka-ui'
import type { StSliderVariant } from './types'
import { reactiveOmit } from '@vueuse/core'
import { computed, ref } from 'vue'
import Slider from '../internal/Slider.vue'
import HudSliderFrame from './hud-slider-frame.vue'
import './stripe-rail.css'

const props = withDefaults(defineProps<SliderRootProps & {
  /** Name of a single thumb, or ordered accessible names for a range. */
  label: string | readonly string[]
  variant?: StSliderVariant
}>(), { variant: 'standard' })
const emit = defineEmits<{
  'update:modelValue': [value: number[]]
  'valueCommit': [value: number[]]
}>()
const slider_props = reactiveOmit(props, 'label', 'variant', 'modelValue')
const local_values = ref(props.defaultValue ?? [props.min ?? 0])
const values = computed(() => props.modelValue === undefined ? local_values.value : props.modelValue)
const has_range = computed(() => (props.max ?? 100) > (props.min ?? 0))
const thumb_labels = computed(() => {
  if (typeof props.label !== 'string')
    return props.label
  const name = props.label
  return values.value && values.value.length > 1
    ? values.value.map((_, i) => `${name} ${i + 1}`)
    : [name]
})

function update_value(value: number[] | undefined) {
  if (!value)
    return
  if (props.modelValue === undefined)
    local_values.value = value
  emit('update:modelValue', value)
}

function commit_step(value: number) {
  update_value([value])
  emit('valueCommit', [value])
}

const slider_bindings = computed(() => ({
  ...slider_props,
  // A zero-length range has no valid thumb position on Reka's percentage scale.
  'modelValue': has_range.value ? values.value : [],
  'disabled': props.disabled || !has_range.value || (props.step ?? 1) <= 0,
  'thumbLabels': thumb_labels.value,
  'onUpdate:modelValue': update_value,
  'onValueCommit': (value: number[]) => emit('valueCommit', value),
}))
</script>

<template>
  <Slider
    v-if="variant === 'standard' || variant === 'stripe-rail'"
    v-bind="slider_bindings"
    :thumb-alignment="thumbAlignment ?? (variant === 'stripe-rail' ? 'overflow' : 'contain')"
    class="min-h-[var(--st-height-xs)] data-[orientation=vertical]:min-w-[var(--st-height-xs)]"
    :class="variant === 'stripe-rail'
      ? 'st-stripe-rail'
      : 'st-slider data-[orientation=vertical]:min-h-[var(--st-height-xs)]'"
  />
  <HudSliderFrame
    v-else
    :variant="variant" :values="values ?? []" :label="label"
    :min="min" :max="max" :step="step" :orientation="orientation"
    :dir="dir" :inverted="inverted" :disabled="disabled"
    @step="commit_step"
  >
    <Slider
      v-if="values?.length && has_range"
      v-bind="slider_bindings" :thumb-alignment="thumbAlignment ?? 'overflow'"
    />
    <span
      v-for="(value, index) in has_range ? [] : values"
      :key="index" role="slider" aria-disabled="true"
      :aria-label="thumb_labels[index]" :aria-valuenow="value" :aria-valuemin="min ?? 0"
      :aria-valuemax="max ?? 100" :aria-orientation="orientation ?? 'horizontal'"
    />
  </HudSliderFrame>
</template>

<style scoped>
.st-slider :deep([data-slot="slider-track"]) {
  border-radius: 999px;
  background: var(--st-edge);
}
.st-slider :deep([data-slot="slider-range"]) { background: var(--st-accent); }
.st-slider :deep([data-slot="slider-thumb"]) {
  width: 20px;
  height: 20px;
  border: 3px solid var(--st-panel);
  border-radius: 50%;
  background: var(--st-text);
  box-shadow: 0 0 0 1px var(--st-line);
  cursor: grab;
}
:is(.st-slider, .st-stripe-rail) :deep([data-slot="slider-thumb"]:active) { cursor: grabbing; }
:is(.st-slider, .st-stripe-rail) :deep([data-slot="slider-thumb"]:focus-visible) {
  outline: 2px solid var(--st-accent);
  outline-offset: 2px;
}
:is(.st-slider, .st-stripe-rail)[data-disabled] :deep([data-slot="slider-thumb"]) { cursor: not-allowed; }
@media (prefers-reduced-motion: reduce) {
  :is(.st-slider, .st-stripe-rail) :deep([data-slot="slider-thumb"]) { transition: none; }
}
@media (pointer: coarse) {
  :is(.st-slider, .st-stripe-rail)[data-orientation="horizontal"] { min-height: 44px; }
  :is(.st-slider, .st-stripe-rail)[data-orientation="vertical"] { min-width: 44px; }
}
</style>

