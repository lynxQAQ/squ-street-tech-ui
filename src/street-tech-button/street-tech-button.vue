<script setup lang="ts">
import { ChevronsRight } from '@lucide/vue'
import type { HTMLAttributes } from 'vue'
import type { StTexture } from '../textures'
import type { StSurfaceOptions } from '../shared/surface-options'
import type { StButtonSize, StButtonTone, StButtonVariant } from './types'
import { Primitive } from 'reka-ui'
import { computed, onBeforeUnmount, ref } from 'vue'
import ControlSurface from '../shared/control-surface.vue'
import { surface_defaults } from '../shared/surface-options'
import { use_click_sound } from './use-click-sound'
import '../theme.css'
import './button.css'

const props = withDefaults(defineProps<StSurfaceOptions & {
  texture?: StTexture
  variant?: StButtonVariant
  tone?: StButtonTone
  size?: StButtonSize
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
  iconOnly?: boolean
  iconWeight?: number | 'normal' | 'bold'
  progress?: number
  max?: number
  block?: boolean
  contentClass?: HTMLAttributes['class']
}>(), {
  ...surface_defaults,
  variant: 'primary',
  tone: 'default',
  size: 'md',
  iconWeight: 400,
  progress: 0,
  max: 1,
  type: 'button',
})

const emit = defineEmits<{
  click: [event: MouseEvent]
  'showcase-complete': []
}>()
const play_click_sound = use_click_sound(() => !props.disabled && !props.loading)

const is_progress = computed(() => props.variant === 'progress')
const is_showcase = computed(() => props.variant === 'showcase')
const is_icon_only = computed(() => props.iconOnly || is_progress.value)
const progress_style = computed(() => {
  const max = Number.isFinite(props.max) ? Math.max(1, Math.trunc(props.max)) : 1
  const progress = Number.isFinite(props.progress) ? Math.min(max, Math.max(0, Math.trunc(props.progress))) : 0
  const step = 360 / max
  return {
    '--st-button-progress-angle': `${progress / max * 360}deg`,
    '--st-button-progress-step': `${step}deg`,
    '--st-button-progress-gap': `${max === 1 ? 0 : Math.min(7, step * 0.16)}deg`,
  }
})
const is_keycap = computed(() => !is_icon_only.value
  && (props.variant === 'icon-top' || props.variant === 'icon-left'))
const sweep_enabled = computed(() => props.hoverSweep && !props.disabled && !props.loading)

const finish = computed(() => {
  if (is_showcase.value || props.variant === 'pure' || props.variant === 'graffiti')
    return undefined
  if (is_icon_only.value)
    return 'disc'
  if (is_keycap.value)
    return 'keycap'
  if (props.variant === 'outstanding' || props.variant === 'launch')
    return props.variant
  if (props.variant === 'primary')
    return 'steel'
  if (props.variant === 'secondary')
    return 'paint'
  if (props.variant === 'outline')
    return 'outline'
  return sweep_enabled.value ? 'bare' : undefined
})

const showcase_ring = ref<HTMLElement | null>(null)
let showcase_animation: Animation | undefined
onBeforeUnmount(() => showcase_animation?.cancel())

async function handle_click(event: MouseEvent): Promise<void> {
  if (props.disabled || props.loading)
    return
  play_click_sound(event)
  emit('click', event)
  if (!is_showcase.value)
    return

  const ring = showcase_ring.value
  showcase_animation?.cancel()
  if (ring?.animate && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    const animation = ring.animate(
      { '--st-button-progress-angle': ['0deg', '360deg'], opacity: [1, 1] },
      { duration: 360, easing: 'cubic-bezier(.3, .5, .45, 1)', fill: 'forwards' },
    )
    showcase_animation = animation
    try {
      await animation.finished
    }
    catch {
      return
    }
  }
  else if (ring) {
    ring.style.setProperty('--st-button-progress-angle', '360deg')
    ring.style.opacity = '1'
  }
  emit('showcase-complete')
}
</script>

<template>
  <Primitive
    as="button" class="st-button" :type="type" :data-size="size" :data-tone="tone"
    :data-variant="variant" :data-block="block || undefined" :data-icon="is_icon_only || undefined"
    :disabled="disabled || loading" :aria-busy="loading || undefined"
    @click="handle_click"
  >
    <ControlSurface
      v-if="finish || texture"
      :finish="finish ?? 'bare'" :texture="texture" :contour="contour"
      :show-dots="showDots" :show-stripes="showStripes"
      :hover-light="hoverLight && !disabled && !loading"
      :hover-sweep="sweep_enabled && !!finish"
    />
    <span v-if="is_progress" aria-hidden="true" class="st-button__progress-ring" :style="progress_style" />
    <span
      class="st-button__content" :class="contentClass"
      :style="{ '--st-button-icon-weight': iconWeight }"
    >
      <span
        v-if="$slots.leading || is_showcase" class="st-button__icon-slot"
        :class="is_showcase ? 'st-button__showcase-disc' : is_keycap ? 'st-button__key-icon' : 'contents'"
      >
        <span v-if="is_showcase" ref="showcase_ring" class="st-button__showcase-ring" aria-hidden="true" />
        <slot name="leading" />
      </span>
      <template v-if="finish === 'outstanding' || finish === 'launch'">
        <span class="st-button__legend">
          <span class="st-button__headline"><slot /></span>
          <span v-if="$slots.caption" class="st-button__caption"><slot name="caption" /></span>
        </span>
        <span class="st-button__end st-button__icon-slot">
          <span v-if="$slots.mark" class="st-button__mark" aria-hidden="true"><slot name="mark" /></span>
          <slot name="trailing">
            <ChevronsRight class="st-button__default-arrow" aria-hidden="true" />
          </slot>
        </span>
      </template>
      <span v-else-if="is_showcase && ($slots.default || $slots.trailing)" class="st-button__showcase-label">
        <slot />
        <slot name="trailing" />
      </span>
      <template v-else>
        <slot />
        <span v-if="$slots.trailing" class="st-button__icon-slot contents">
          <slot name="trailing" />
        </span>
      </template>
    </span>
    <span v-if="loading" class="st-button__loader" aria-hidden="true" />
  </Primitive>
</template>
