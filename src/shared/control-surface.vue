<script setup lang="ts">
import type { StSurfaceOptions } from './surface-options'
import type { StTexture } from '../textures'
import { computed, ref } from 'vue'
import StTextureLayer from '../st-texture-layer.vue'
import { surface_contour } from './contour'
import { surface_defaults, surface_print } from './surface-options'
import { useSurfaceLight, useSurfaceSweep } from './use-surface-light'

const props = withDefaults(defineProps<StSurfaceOptions & {
  texture?: StTexture
  finish?: 'steel' | 'paint' | 'outline' | 'selected' | 'inset' | 'disc' | 'bare' | 'row' | 'keycap' | 'outstanding' | 'launch'
}>(), { ...surface_defaults, finish: 'steel' })

const surface = ref<HTMLElement | null>(null)
const sweep = ref<HTMLElement | null>(null)
const print_mask = computed(() => {
  if (props.finish === 'disc' || props.finish === 'bare' || props.finish === 'row')
    return 'none'
  return surface_print(props.showDots, props.showStripes)
})
// The default silhouette follows the host radius, including caller-supplied utility classes.
const profile = computed(() => {
  if (props.contour && props.finish !== 'disc' && props.finish !== 'row' && props.finish !== 'launch')
    return surface_contour(props.contour).profile
  return undefined
})
useSurfaceLight(surface, () => props.hoverLight && props.finish !== 'bare')
useSurfaceSweep(sweep)
</script>

<template>
  <span ref="surface" aria-hidden="true" class="st-surface" :data-finish="finish" :data-contour="profile ? true : undefined" :style="{ '--profile': profile }">
    <span class="st-surface__plate">
      <StTextureLayer v-if="texture" :texture="texture" />
      <span v-if="print_mask !== 'none'" class="st-surface__print" :data-print="print_mask" />
      <span v-if="hoverLight && finish !== 'bare'" class="st-surface__light" />
      <span v-if="hoverSweep" ref="sweep" class="st-surface__sweep" />
    </span>
  </span>
</template>

<style scoped>
.st-surface {
  --cut: min(var(--st-cut), .55em);
  --pigment: var(--st-pigment, var(--st-accent));
  --fill: var(--st-key-fill);
  --rim: var(--st-edge);
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  box-shadow: var(--st-shadow);
  pointer-events: none;
}
.st-surface__plate {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border: var(--st-line-width) solid var(--rim);
  border-radius: inherit;
  background: var(--fill);
  box-shadow: var(--st-key-light);
}
/* Explicit cut contours paint the border and inset face from the same path. */
.st-surface[data-contour] {
  border-radius: 0;
  background: var(--rim);
  clip-path: var(--profile);
}
.st-surface[data-contour] .st-surface__plate {
  inset: var(--st-line-width);
  border: 0;
  clip-path: var(--profile);
}
.st-surface[data-finish="paint"] {
  --fill: var(--pigment);
  --rim: var(--pigment);
}
.st-surface:is([data-finish="outline"], [data-finish="selected"]) {
  --rim: var(--st-outline-edge, var(--pigment));
  --fill: var(--st-panel);
}
.st-surface[data-finish="outstanding"] {
  --rim: color-mix(in srgb, var(--pigment) 30%, var(--st-raised));
}
.st-surface[data-finish="launch"] {
  --launch-rise: 7px;
  --launch-shoulder: 62%;
  --launch-bevel: 13px;
  border-radius: 0;
  background:
    linear-gradient(color-mix(in srgb, var(--launch-edge) 70%, #242528) 0 0)
      left 0 top var(--launch-rise) / var(--launch-shoulder) 1px no-repeat,
    var(--launch-edge);
  clip-path: polygon(0 var(--launch-rise), var(--launch-shoulder) var(--launch-rise),
    calc(var(--launch-shoulder) + var(--launch-rise)) 0, calc(100% - var(--launch-bevel)) 0,
    100% var(--launch-bevel), 100% calc(100% - var(--launch-bevel)),
    calc(100% - var(--launch-bevel)) 100%, 0 100%);
}
.st-surface[data-finish="launch"] .st-surface__plate {
  border: 0;
  box-shadow: none;
  background:
    linear-gradient(var(--launch-sheen, transparent) 0 0),
    var(--omnibox-street-tech-paint-grain),
    linear-gradient(128deg, #2e2f31, #232426 60%, #18191b 60%, #111113);
  clip-path: polygon(2px calc(var(--launch-rise) + 1px),
    var(--launch-shoulder) calc(var(--launch-rise) + 1px),
    calc(var(--launch-shoulder) + var(--launch-rise) + 1px) 2px, calc(100% - var(--launch-bevel) - 1px) 2px,
    calc(100% - 2px) calc(var(--launch-bevel) + 1px), calc(100% - 2px) calc(100% - var(--launch-bevel) - 1px),
    calc(100% - var(--launch-bevel) - 1px) calc(100% - 2px), 2px calc(100% - 2px));
}
.st-surface[data-finish="launch"] .st-surface__plate::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    linear-gradient(110deg, var(--launch-edge) 14px, transparent 14px)
      left 0 top var(--launch-rise) / 18px 38px no-repeat,
    linear-gradient(135deg, transparent 0 7px, var(--launch-edge) 7px 34px, transparent 34px 40px,
      var(--launch-edge) 40px 48px, transparent 48px 53px, var(--launch-edge) 53px)
      right bottom / 46% 10px no-repeat;
}
.st-surface[data-finish="launch"] .st-surface__plate::after {
  content: '';
  position: absolute;
  right: 1px;
  bottom: 9px;
  width: 65px;
  height: 30px;
  background: radial-gradient(circle, var(--launch-edge) .7px, transparent .95px) 0 0 / 4px 4px;
  mask-image: linear-gradient(145deg, transparent 40%, rgb(0 0 0 / 44%) 100%);
}
.st-surface[data-finish="keycap"] { --rim: var(--st-key-rim, var(--st-edge)); }
.st-surface[data-finish="inset"] { --fill: var(--st-panel); }
.st-surface[data-finish="disc"] { border-radius: 50%; }
.st-surface:is([data-finish="bare"], [data-finish="row"]) {
  --fill: transparent;
  --rim: transparent;
  box-shadow: none;
}
.st-surface:is([data-finish="bare"], [data-finish="row"]) .st-surface__plate { box-shadow: none; }
.st-surface__print, .st-surface__light, .st-surface__sweep {
  position: absolute;
  inset: 0;
}
.st-surface__print {
  --dots: radial-gradient(circle, currentColor .65px, transparent .85px) 0 0 / 4px 4px;
  --stripes: repeating-linear-gradient(-55deg, transparent 0 4px, currentColor 4px 5px);
  opacity: .12;
  mask-image: linear-gradient(110deg, transparent 38%, black);
}
.st-surface__print[data-print="dots"] { background: var(--dots); }
.st-surface__print[data-print="stripes"] { background: var(--stripes); }
.st-surface__print[data-print="both"] { background: var(--dots), var(--stripes); }
.st-surface__light {
  opacity: 0;
  background: radial-gradient(ellipse at var(--st-light-x, 50%) var(--st-light-y, 50%),
    rgb(255 255 255 / 7%), transparent 78%);
  transition: opacity 140ms ease-out;
}
.st-surface[data-lit] .st-surface__light { opacity: 1; }
.st-surface__sweep {
  transform: translateX(-100%);
  background: linear-gradient(110deg, transparent 25%, rgb(255 255 255 / 10%) 50%, transparent 75%);
}
:is(:disabled, [aria-disabled="true"], [aria-busy="true"]) > .st-surface .st-surface__sweep {
  display: none;
}
@media (prefers-reduced-motion: reduce) {
  .st-surface__light, .st-surface__sweep { display: none; }
}
</style>
