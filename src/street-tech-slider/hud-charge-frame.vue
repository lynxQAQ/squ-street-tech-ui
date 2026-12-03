<script setup lang="ts">
import { useId } from 'vue'

defineProps<{ start: number, end: number, reversed: boolean }>()
const id = useId()
</script>

<template>
  <svg
    class="charge-frame" :class="{ 'charge-frame--reversed': reversed }"
    viewBox="0 0 400 48" preserveAspectRatio="none" aria-hidden="true" focusable="false"
  >
    <defs>
      <linearGradient :id="`${id}-heat`">
        <stop stop-color="var(--charge-start)" />
        <stop offset=".5" stop-color="var(--st-charge-mid, color-mix(in srgb, var(--charge-start), var(--charge-end)))" />
        <stop offset="1" stop-color="var(--charge-end)" />
      </linearGradient>
      <pattern :id="`${id}-breaks`" x="9" width="91.5" height="6" patternUnits="userSpaceOnUse">
        <rect width="2" height="6" rx="1" fill="var(--st-panel)" opacity=".55" />
      </pattern>
    </defs>
    <!-- All layers share the slanted axes so their rounded ends stay concentric. -->
    <g transform="matrix(1 -.012 .27 1 1 5)">
      <rect width="387" height="42" rx="4" fill="var(--st-line)" />
      <rect x="1" y="1" width="384" height="37" rx="4" fill="var(--st-raised)" />
      <rect x="6" y="4" width="372" height="22" rx="3.5" fill="var(--st-panel)" />
      <rect x="9" y="7" width="366" height="16" rx="2.5" fill="var(--st-edge)" />
      <rect x="6" y="28" width="372" height="8" rx="2.5" fill="var(--st-panel)" />
      <rect x="9" y="30" width="366" height="4" rx="1.5" fill="var(--st-edge)" />
      <rect :x="9 + start * 366" y="7" :width="(end - start) * 366" height="16" rx="2.5" :fill="`url(#${id}-heat)`" />
      <rect :x="9 + start * 366" y="30" :width="(end - start) * 366" height="4" rx="1.5" fill="var(--st-charge-strip, var(--charge-start))" />
      <rect x="9" y="30" width="366" height="4" rx="1.5" :fill="`url(#${id}-breaks)`" />
    </g>
  </svg>
</template>

<style scoped>
.charge-frame {
  --charge-start: var(--st-charge-start, color-mix(in srgb, var(--st-accent) 56%, var(--st-muted)));
  --charge-end: var(--st-charge-end, color-mix(in srgb, var(--st-accent) 64%, var(--st-muted)));
  display: block;
}
.charge-frame--reversed { transform: scaleX(-1); }
</style>
