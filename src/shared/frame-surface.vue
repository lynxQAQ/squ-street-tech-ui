<script setup lang="ts">
import type { StFrameVariant } from '../street-tech-sidebar/frame-types'

defineProps<{ variant: StFrameVariant }>()
</script>

<template>
  <span class="st-frame" aria-hidden="true" :data-frame="variant" />
</template>

<style scoped>
@layer components {
  .st-frame {
    position: absolute;
    z-index: -1;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    border: var(--st-line-width) solid var(--st-edge);
    border-radius: inherit;
    background: var(--st-key-fill);
    box-shadow: var(--st-key-light), var(--st-frame-shadow, var(--st-shadow));
  }
  .st-frame:where([data-frame="split-plate"]) {
    background: var(--st-panel);
  }
  .st-frame:where([data-frame="rail-shell"]) {
    border-inline-start: 4px solid var(--st-edge);
  }
  .st-frame:where([data-frame="bracket-panel"]) {
    border-width: 2px;
    border-color: var(--st-line);
  }
  .st-frame:where([data-frame="notch-stack"]) {
    border-bottom-width: 4px;
    background: var(--st-raised);
  }
  .st-frame:where([data-frame="edge-bay"])::after {
    position: absolute;
    inset-block-start: 12px;
    inset-inline-end: 12px;
    width: 18px;
    height: 3px;
    border-radius: 999px;
    background: var(--st-frame-accent, var(--st-accent));
    content: '';
  }
}
</style>

<style>
@layer components {
  .st-frame-header {
    min-width: 0;
    border-bottom: var(--st-line-width) solid var(--st-edge);
  }
  [data-shell="split-plate"] > .st-frame-header {
    border-radius: var(--st-radius) var(--st-radius) 0 0;
    background: var(--st-raised);
  }
  [data-shell="edge-bay"] > .st-frame-header {
    padding-inline-end: 36px;
  }
}
</style>
