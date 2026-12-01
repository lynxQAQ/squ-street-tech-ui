<script setup lang="ts">
import { computed } from 'vue'
import '../theme.css'
import './button-group.css'

const props = withDefaults(defineProps<{
  label: string
  /** Degrees from vertical. */
  angle?: number
  gap?: number
  height?: number
}>(), { angle: 12, gap: 4, height: 50 })

const geometry = computed(() => {
  const angle = Number.isFinite(props.angle) ? Math.max(0, Math.min(24, props.angle)) : 12
  return {
    '--st-group-angle': angle + 'deg',
    '--st-group-shear': Math.tan(angle * Math.PI / 180) / 2,
    '--st-group-gap': (Number.isFinite(props.gap) ? Math.max(0, props.gap) : 4) + 'px',
    '--st-group-height': (Number.isFinite(props.height) ? Math.max(44, props.height) : 50) + 'px',
  }
})
</script>

<template>
  <div role="group" :aria-label="label" class="st-button-group st-theme-fallback" :style="geometry">
    <slot />
  </div>
</template>
