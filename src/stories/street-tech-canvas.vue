<script setup lang="ts">
import type { StThemePreset } from '../shared/theme'
import { ref } from 'vue'
import StTheme from '../st-theme.vue'

const props = withDefaults(defineProps<{ initialPreset?: StThemePreset }>(), {
  initialPreset: 'project',
})
const preset = ref<StThemePreset>(props.initialPreset)
const light = ref(false)
</script>

<template>
  <StTheme class="st-canvas" :class="light ? 'light' : 'dark'" :preset="preset">
    <div class="st-canvas__themes" role="group" aria-label="预览主题">
      <button
        v-for="item in (['project', 'acid'] as const)"
        :key="item" type="button" :aria-pressed="preset === item"
        @click="preset = item"
      >
        <i :data-color="item" aria-hidden="true" />
        {{ item === 'project' ? '项目薄荷绿' : '荧光黄绿' }}
      </button>
      <button type="button" :aria-pressed="light" @click="light = !light">浅色模式</button>
    </div>
    <slot />
  </StTheme>
</template>

<style scoped>
.st-canvas {
  background: var(--st-bg);
  padding: clamp(14px, 3vw, 42px);
  min-width: 0;
  min-height: 100vh;
  color-scheme: dark;
}
.st-canvas.light { color-scheme: light; }
.st-canvas__themes { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 22px; }
.st-canvas__themes button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 9px;
  border: 1px solid transparent;
  color: var(--st-muted);
  border-radius: var(--st-radius);
  font: inherit;
  font-size: 0.75rem;
  cursor: pointer;
}
.st-canvas__themes [aria-pressed="true"] { color: var(--st-text); border-color: var(--st-line); }
.st-canvas__themes button:focus-visible { outline: 2px solid var(--st-accent); }
.st-canvas__themes i { width: 9px; height: 9px; border-radius: 50%; background: var(--st-accent, #00ffa3); }
.st-canvas__themes [data-color="acid"] { background: #c7fa24; }
</style>
