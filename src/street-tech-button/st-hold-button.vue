<script setup lang="ts">
import { Check, Play, Zap } from '@lucide/vue'
import type { StHoldButtonVariant } from './types'
import type { StTexture } from '../textures'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import StTextureLayer from '../st-texture-layer.vue'
import './hold-button.css'

const props = withDefaults(defineProps<{
  texture?: StTexture
  label: string
  variant?: StHoldButtonVariant
  duration?: number
  disabled?: boolean
}>(), { variant: 'ring', duration: 1000 })

const emit = defineEmits<{ complete: [] }>()
const state = ref<'idle' | 'holding' | 'complete'>('idle')
const hold_ms = computed(() => Number.isFinite(props.duration) && props.duration > 0 ? props.duration : 1000)
// A pointer ID or a physical key owns the gesture until release.
let owner: number | string | null = null
let deadline = 0
let timer: ReturnType<typeof setTimeout>

function reset() {
  clearTimeout(timer)
  owner = null
  state.value = 'idle'
  window.removeEventListener('blur', reset)
  document.removeEventListener('visibilitychange', visibility_changed)
}

function visibility_changed() {
  if (document.hidden)
    reset()
}

function complete() {
  if (state.value !== 'holding' || props.disabled || document.hidden)
    return reset()
  state.value = 'complete'
  emit('complete')
}

function start(source: number | string) {
  if (props.disabled || owner !== null)
    return
  reset()
  owner = source
  state.value = 'holding'
  deadline = performance.now() + hold_ms.value
  timer = setTimeout(complete, hold_ms.value)
  window.addEventListener('blur', reset)
  document.addEventListener('visibilitychange', visibility_changed)
}

function release(source: number | string) {
  if (owner !== source)
    return
  // Release may beat a due timer to the event loop.
  if (state.value === 'holding' && performance.now() >= deadline)
    complete()
  const finished = state.value === 'complete'
  reset()
  if (finished) {
    state.value = 'complete'
    timer = setTimeout(reset, 450)
  }
}

function pointer_down(event: PointerEvent) {
  if (event.button !== 0 || event.isPrimary === false || props.disabled || owner !== null)
    return
  const button = event.currentTarget as HTMLButtonElement
  button.setPointerCapture?.(event.pointerId)
  start(event.pointerId)
}

function pointer_move(event: PointerEvent) {
  if (owner !== event.pointerId)
    return
  // Captured touch pointers keep targeting the button after leaving its hit area.
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const outside_x = event.clientX < rect.left || event.clientX > rect.right
  const outside_y = event.clientY < rect.top || event.clientY > rect.bottom
  if (outside_x || outside_y)
    reset()
}

function cancel_pointer(event: PointerEvent) {
  if (owner === event.pointerId)
    reset()
}

function key_down(event: KeyboardEvent) {
  if (event.key === 'Escape')
    return reset()
  if (event.key !== ' ' && event.key !== 'Enter')
    return
  event.preventDefault()
  if (!event.repeat)
    start(event.key)
}

watch(() => [props.disabled, props.duration], reset, { flush: 'sync' })
onBeforeUnmount(reset)
</script>

<template>
  <button
    type="button" class="st-hold" :disabled="disabled" :aria-label="label" :title="label"
    :aria-description="state === 'complete' ? '已完成' : '长按或按住空格、回车，提前松开可取消。'"
    :data-variant="variant" :data-state="state" :style="{ '--st-hold-duration': `${hold_ms}ms` }"
    @pointerdown="pointer_down" @pointermove="pointer_move" @pointerup="release($event.pointerId)"
    @pointerleave="cancel_pointer" @pointercancel="cancel_pointer" @lostpointercapture="cancel_pointer"
    @keydown="key_down" @keyup="release($event.key)" @blur="reset" @contextmenu.prevent
    @click.stop.prevent
  >
    <span aria-hidden="true" class="st-hold__race">
      <svg viewBox="0 0 64 64" class="st-hold__meter" focusable="false">
        <circle class="st-hold__track" cx="32" cy="32" r="26" />
        <circle class="st-hold__progress" cx="32" cy="32" r="26" pathLength="100" transform="rotate(-90 32 32)" />
      </svg>
      <span v-if="variant === 'knob'" class="st-hold__scale" />
      <span class="st-hold__cap"><StTextureLayer v-if="texture" :texture="texture" /></span>
      <span v-if="variant === 'knob'" class="st-hold__rotor" />
      <span class="st-hold__stamp">
        <Check class="st-icon" v-if="state === 'complete'" aria-hidden="true" />
        <slot v-else name="icon">
          <component class="st-icon" :is="variant === 'knob' ? Play : Zap" aria-hidden="true" />
        </slot>
      </span>
    </span>
  </button>
</template>
