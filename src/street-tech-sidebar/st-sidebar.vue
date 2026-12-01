<script setup lang="ts">
import type { StFrameVariant } from './frame-types'
import FrameSurface from '../shared/frame-surface.vue'

withDefaults(defineProps<{ variant?: StFrameVariant }>(), { variant: 'frame-dock' })
</script>

<template>
  <aside
    class="st-sidebar"
    :data-shell="variant"
  >
    <FrameSurface :variant="variant" />
    <slot />
  </aside>
</template>

<style scoped>
@layer components {
  .st-sidebar {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    width: 100%;
    min-width: 0;
    height: 100%;
    min-height: 0;
    padding: 5px;
    border-radius: calc(var(--st-radius) + 5px);
    color: var(--st-text);
  }
}
</style>
