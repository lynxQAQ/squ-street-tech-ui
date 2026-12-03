<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  start: number
  end: number
  valueText: string
}>()

const start_percent = computed(() => 100 * Math.min(1, Math.max(0, props.start)))
const end_percent = computed(() => 100 * Math.min(1, Math.max(0, props.end)))
const span_percent = computed(() => Math.max(0, end_percent.value - start_percent.value))
const readout_size = computed(() => Math.min(34, 112 / Math.max(1, props.valueText.length)))
</script>

<template>
  <svg
    class="st-dial" viewBox="0 0 128 128" aria-hidden="true" focusable="false"
  >
    <circle cx="64" cy="64" r="60" fill="var(--st-panel)" stroke="var(--st-edge)" stroke-width="2" />
    <circle cx="64" cy="64" r="51" fill="none" stroke="var(--st-raised)" stroke-width="9" />
    <circle
      v-if="span_percent > 0" cx="64" cy="64" r="51" fill="none" pathLength="100"
      stroke="var(--st-accent)" stroke-width="9" transform="rotate(-90 64 64)"
      :stroke-dasharray="`${span_percent} 100`" :stroke-dashoffset="-start_percent"
    />
    <path d="m61 33 13-1-7 8 5-1-14 13 4-10-6 1Z" fill="var(--st-muted)" />
    <text
      x="64" y="72" text-anchor="middle" dominant-baseline="central" :font-size="readout_size"
      class="st-dial__value font-mono"
    >{{ valueText }}</text>
  </svg>
</template>

<style scoped>
.st-dial {
  display: block;
  flex: 0 1 auto;
  width: clamp(64px, 25%, 108px);
  max-width: 100%;
  height: auto;
  overflow: visible;
  pointer-events: none;
  user-select: none;
}
.st-dial__value {
  fill: var(--st-text);
  font-style: italic;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
}
</style>
