<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import type { StSurfaceOptions } from '../shared/surface-options'
import type { StSegmentOption } from './segment-option'
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'
import ControlSurface from '../shared/control-surface.vue'
import { surface_defaults } from '../shared/surface-options'

withDefaults(defineProps<StSurfaceOptions & {
  modelValue?: string
  options: readonly StSegmentOption[]
  disabled?: boolean
  itemClass?: HTMLAttributes['class']
}>(), surface_defaults)

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
defineSlots<{
  icon?: (props: { option: StSegmentOption, selected: boolean }) => unknown
}>()
</script>

<template>
  <RadioGroupRoot
    orientation="horizontal"
    :model-value="modelValue"
    :disabled="disabled"
    class="st-segments"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <RadioGroupItem
      v-for="option in options"
      :key="option.value"
      v-slot="{ checked }"
      :value="option.value"
      :disabled="option.disabled"
      class="st-segments__option" :class="itemClass"
    >
      <ControlSurface
        :finish="checked ? 'paint' : 'steel'" :contour="option.contour ?? contour"
        :hover-light="hoverLight && !disabled && !option.disabled"
        :show-dots="showDots" :show-stripes="showStripes" :hover-sweep="hoverSweep && !disabled && !option.disabled"
      />
      <span v-if="$slots.icon" aria-hidden="true" class="inline-flex shrink-0 items-center">
        <slot name="icon" :option="option" :selected="checked" />
      </span>
      <span class="min-w-0 truncate">{{ option.label }}</span>
    </RadioGroupItem>
  </RadioGroupRoot>
</template>

<style scoped>
@layer components {
  .st-segments {
    display: flex;
    align-items: stretch;
    gap: 4px;
    padding: 4px 6px;
    border: var(--st-line-width) solid var(--st-edge);
    border-radius: calc(var(--st-radius) + 4px);
    background: var(--st-bg);
    min-width: 0;
  }
  .st-segments__option {
    position: relative;
    isolation: isolate;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    flex: 1 1 0;
    min-width: 0;
    min-height: 36px;
    padding: 5px 10px;
    border: 0;
    border-radius: var(--st-radius);
    background: transparent;
    color: var(--st-text);
    font-size: .875rem;
    font-weight: 750;
    cursor: pointer;
  }
  .st-segments__option > .st-surface {
    transform: skewX(-6deg) scaleX(.98);
    --st-shadow: none;
  }
  .st-segments__option[data-state='checked'] { color: var(--st-on-accent); }
  .st-segments__option:disabled { opacity: .45; cursor: default; }
  .st-segments__option:focus-visible { outline: 2px solid var(--st-accent); outline-offset: 2px; }
}
</style>
