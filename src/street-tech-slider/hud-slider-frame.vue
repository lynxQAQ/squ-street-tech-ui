<script setup lang="ts">
import { Minus, Plus } from '@lucide/vue'
import type { StHudSliderVariant } from './types'
import { useDirection } from 'reka-ui'
import { computed, toRef } from 'vue'
import { StButton } from '../street-tech-button'
import HudChargeFrame from './hud-charge-frame.vue'
import HudDial from './hud-dial.vue'
import HudLinearMeter from './hud-linear-meter.vue'

const props = withDefaults(defineProps<{
  variant: StHudSliderVariant
  values: readonly number[]
  label: string | readonly string[]
  min?: number
  max?: number
  step?: number
  orientation?: 'horizontal' | 'vertical'
  dir?: 'ltr' | 'rtl'
  inverted?: boolean
  disabled?: boolean
}>(), { min: 0, max: 100, step: 1, orientation: 'horizontal' })
const emit = defineEmits<{ step: [value: number] }>()
const direction = useDirection(toRef(props, 'dir'))
const reversed = computed(() =>
  (props.orientation === 'horizontal' && direction.value === 'rtl') !== props.inverted,
)
const title = computed(() => typeof props.label === 'string' ? props.label : props.label.join(' / '))
const value_text = computed(() => props.values.join(' – ') || '—')
const single_value = computed(() => props.values.length === 1 ? props.values[0] : undefined)
const locked = computed(() =>
  props.disabled || !props.values.length || props.max <= props.min || props.step <= 0,
)
const cell_fraction = computed(() => props.max > props.min && props.step > 0
  ? Math.max(1 / 24, Math.min(1, props.step / (props.max - props.min)))
  : 1)

function fraction(value: number) {
  if (props.max <= props.min)
    return 0
  return Math.max(0, Math.min(1, (value - props.min) / (props.max - props.min)))
}
const start = computed(() => props.values.length > 1 ? fraction(Math.min(...props.values)) : 0)
const end = computed(() => props.values.length ? fraction(Math.max(...props.values)) : 0)

function nudge(direction: -1 | 1) {
  const current = single_value.value
  if (current === undefined || locked.value)
    return
  // Counting steps from min also handles off-grid input and a final, partial interval.
  const position = Number(((current - props.min) / props.step).toPrecision(14))
  const index = direction > 0 ? Math.floor(position) + 1 : Math.ceil(position) - 1
  const next = Number((props.min + index * props.step).toPrecision(14))
  const bounded = Math.max(props.min, Math.min(props.max, next))
  if (current !== bounded)
    emit('step', bounded)
}
</script>

<template>
  <div
    class="st-hud" :data-variant="variant" :data-orientation="orientation"
    :data-reversed="reversed || undefined"
    :dir="direction" :data-disabled="locked || undefined"
  >
    <HudDial v-if="variant === 'charge-dial'" :start="start" :end="end" :value-text="value_text" />
    <div class="st-hud__body">
      <div class="st-hud__heading">
        <span class="st-hud__label">{{ title }}</span>
        <span v-if="variant !== 'charge-dial'" class="st-hud__reading font-mono" aria-hidden="true">
          {{ value_text }} <small v-if="single_value !== undefined">/ {{ max }}</small>
        </span>
        <span v-if="single_value !== undefined" class="st-hud__steps">
          <StButton
            type="button" icon-only size="xs" variant="secondary"
            :aria-label="`减少${title}`" :disabled="locked || single_value <= min" @click="nudge(-1)"
          >
            <Minus class="st-icon" aria-hidden="true" />
          </StButton>
          <StButton
            type="button" icon-only size="xs" variant="secondary"
            :aria-label="`增加${title}`" :disabled="locked || single_value >= max" @click="nudge(1)"
          >
            <Plus class="st-icon" aria-hidden="true" />
          </StButton>
        </span>
      </div>
      <div class="st-hud__rail">
        <div v-if="variant !== 'charge-dial'" class="st-hud__art" aria-hidden="true">
          <HudChargeFrame v-if="variant === 'charge-frame'" :start="start" :end="end" :reversed="reversed" />
          <HudLinearMeter
            v-else :variant="variant" :start="start"
            :end="end" :cell-fraction="cell_fraction" :reversed="reversed"
          />
        </div>
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped src="./hud-slider.css"></style>
