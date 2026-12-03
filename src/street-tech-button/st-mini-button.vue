<script setup lang="ts">
import type { StMiniButtonVariant } from './types'
import type { StTexture } from '../textures'
import { injectToolbarRootContext, ToolbarButton, ToolbarLink } from 'reka-ui'
import { computed } from 'vue'
import StTextureLayer from '../st-texture-layer.vue'
import { use_click_sound } from './use-click-sound'
import './compact-buttons.css'

const props = withDefaults(defineProps<{
  texture?: StTexture
  variant?: StMiniButtonVariant
  label?: string
  href?: string
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  soundEnabled?: boolean
}>(), {
  variant: 'key',
  type: 'button',
  soundEnabled: true,
})

const emit = defineEmits<{ click: [event: MouseEvent] }>()
const play_click_sound = use_click_sound(() => props.soundEnabled && !props.disabled)
// Reka 登记挂载时可聚焦的工具项。禁用时退出登记，重新启用后工具栏也会恢复 Tab 入口。
const toolbar = injectToolbarRootContext(null)
const element = computed(() => {
  if (props.href && !props.disabled)
    return toolbar ? ToolbarLink : 'a'
  return toolbar && !props.disabled ? ToolbarButton : 'button'
})

function handle_click(event: MouseEvent): void {
  if (props.disabled)
    return
  play_click_sound(event)
  emit('click', event)
}
</script>

<template>
  <component
    :is="element" :href="!disabled ? href : undefined"
    class="st-mini-button" :class="{ 'st-texture-host': texture }" :data-variant="variant" :type="href && !disabled ? undefined : type"
    :disabled="disabled" :aria-label="label" :title="label"
    @click="handle_click"
  >
    <StTextureLayer v-if="texture" :texture="texture" />
    <slot>{{ label }}</slot>
  </component>
</template>
