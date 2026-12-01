<script setup lang="ts">
import type { StLineVariant } from './types'
import { computed } from 'vue'
import { ST_LINE_BRIDGE } from './ink-paths'
import '../theme.css'

const props = withDefaults(defineProps<{
  variant?: StLineVariant
  slashCount?: number
  slashWidth?: number
}>(), { variant: 'straight', slashCount: 2, slashWidth: 4 })

const slash_count = computed(() => Number.isFinite(props.slashCount)
  ? Math.min(64, Math.max(0, Math.trunc(props.slashCount)))
  : 2)
const slash_width = computed(() => Number.isFinite(props.slashWidth) && props.slashWidth > 0
  ? props.slashWidth
  : 4)

// 闭合笔形保留落笔的宽边和提笔的尖角；反 Z 与正 Z 共用同一笔形。
const z_path = `
  M3 8 Q82 2 168 1 Q177 1 171 6 L75 23 Q142 18 237 15
  L231 17 L239 17 Q150 22 59 31 Q50 31 54 26 L148 8
  Q80 11 6 15 L1 13 Z`

const ink_paths: Record<Exclude<StLineVariant, 'slash-line'>, string> = {
  'straight': `
    M1 16 L4 12 Q100 13 190 14 L237 15 L230 16 L239 16
    Q137 18 46 19 L6 20 L4 18 Z`,
  'bridge': ST_LINE_BRIDGE.path,
  'z': z_path,
  'reverse-z': z_path,
  'flick': `
    M2 24 C49 12 104 1 143 1 Q154 1 149 7 L141 15
    Q188 4 237 1 L233 5 L239 3 L236 8 Q194 9 143 22
    Q137 25 132 20 Q130 18 135 13 L141 7
    C110 7 52 20 8 31 L5 28 L1 28 Z`,
  'double': `
    M2 16 Q105 3 225 2 L218 5 Q102 9 6 23 L1 20 Z
    M36 26 Q131 14 239 9 L232 12 Q131 20 41 31 L35 30 Z`,
}
</script>

<template>
  <span
    v-if="variant === 'slash-line'"
    class="st-graffiti-line st-slash-line st-theme-fallback"
    aria-hidden="true"
  >
    <svg
      v-for="n in slash_count" :key="n" class="st-slash-line__stroke"
      :width="slash_width" height="72%" focusable="false"
    >
      <rect width="100%" height="100%" />
    </svg>
    <svg class="st-slash-line__tail" viewBox="0 0 207 32" preserveAspectRatio="none" focusable="false">
      <path d="M0 19 L3 13 L156 14 L206 16 L189 17 L42 19 Z" />
    </svg>
  </span>
  <svg
    v-else
    class="st-graffiti-line st-theme-fallback"
    :viewBox="`0 0 ${ST_LINE_BRIDGE.width} ${ST_LINE_BRIDGE.height}`"
    preserveAspectRatio="none"
    aria-hidden="true"
    focusable="false"
  >
    <path
      :d="ink_paths[variant]"
      :transform="variant === 'reverse-z' ? 'translate(240 0) scale(-1 1)' : undefined"
    />
  </svg>
</template>

<style scoped>
@layer components {
  .st-graffiti-line {
    display: block;
    width: 100%;
    height: 1em;
    fill: var(--st-accent);
    pointer-events: none;
  }
  .st-slash-line {
    --slash-angle: 28deg;
    display: flex;
    align-items: center;
    overflow: clip;
  }
  /* 为首笔左下端预留半个水平偏移，防止倾斜后被容器裁掉。 */
  .st-slash-line:has(> .st-slash-line__stroke)::before {
    content: '';
    flex: none;
    height: 72%;
    aspect-ratio: calc(tan(var(--slash-angle)) / 2);
  }
  .st-slash-line__stroke {
    flex: none;
    margin-right: 4px;
    transform: skewX(calc(-1 * var(--slash-angle)));
  }
  .st-slash-line__tail { flex: 1; min-width: 0; height: 100%; }
}
</style>
