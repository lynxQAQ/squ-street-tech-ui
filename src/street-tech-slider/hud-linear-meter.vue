<script setup lang="ts">
import { computed, useId } from 'vue'

const props = defineProps<{
  variant: 'charge-bar' | 'ability-slots'
  start: number
  end: number
  cellFraction: number
  reversed: boolean
}>()

const shape_id = useId()
const cells = computed(() => Math.ceil(Number((1 / props.cellFraction).toPrecision(14))))
// Use the slider's step grid, including the shorter last cell for an uneven range.
function cell_width(index: number) {
  return 400 * Math.min(props.cellFraction, 1 - index * props.cellFraction)
}
</script>

<template>
  <svg
    class="hud-meter" :class="{ 'hud-meter--reversed': reversed }" viewBox="0 0 400 32"
    preserveAspectRatio="none" aria-hidden="true" focusable="false"
  >
    <defs>
      <clipPath :id="shape_id">
        <rect v-if="variant === 'charge-bar'" y="8" width="400" height="16" rx="8" />
        <rect
          v-for="n in (variant === 'ability-slots' ? cells : 0)" :key="n"
          :x="400 * (n - 1) * cellFraction" y="6" :width="cell_width(n - 1) * .92"
          height="20" rx="4"
        />
      </clipPath>
    </defs>
    <g :clip-path="`url(#${shape_id})`">
      <rect width="400" height="32" fill="var(--st-edge)" />
      <rect
        :x="start * 400" :width="(end - start) * 400" height="32"
        :class="{ 'hud-meter__charge': variant === 'charge-bar' }" fill="var(--st-accent)"
      />
    </g>
  </svg>
</template>

<style scoped>
.hud-meter { display: block; width: 100%; height: 100%; pointer-events: none; }
.hud-meter--reversed { transform: scaleX(-1); }
.hud-meter__charge { fill: color-mix(in srgb, var(--st-accent) 64%, var(--st-muted)); }
</style>
