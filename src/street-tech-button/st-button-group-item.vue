<script setup lang="ts">
import type { ButtonHTMLAttributes, ComponentPublicInstance, HTMLAttributes } from 'vue'
import type { StTexture } from '../textures'
import { injectToolbarRootContext, ToolbarButton, ToolbarLink } from 'reka-ui'
import { computed, useTemplateRef } from 'vue'
import StTextureLayer from '../st-texture-layer.vue'
import { use_click_sound } from './use-click-sound'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<{
  as?: 'button' | 'output'
  width?: number | string
  ratio?: number
  variant?: 'default' | 'primary'
  mark?: boolean
  texture?: StTexture
  contentClass?: HTMLAttributes['class']
  href?: string
  type?: 'button' | 'submit' | 'reset'
  disabled?: ButtonHTMLAttributes['disabled']
}>(), { as: 'button', ratio: 1, type: 'button' })
const play_click_sound = use_click_sound(() => props.as === 'button' && !props.disabled)

const allocation = computed(() => {
  if (props.width !== undefined)
    return { flex: '0 0 ' + (typeof props.width === 'number' ? props.width + 'px' : props.width) }
  const weight = Number.isFinite(props.ratio) && props.ratio > 0 ? props.ratio : 1
  return { flex: weight + ' 1 0px' }
})

const toolbar = injectToolbarRootContext(null)
const is_link = computed(() => props.as === 'button' && !!props.href && !props.disabled)
const element = computed(() => {
  if (props.as === 'output')
    return 'output'
  if (is_link.value)
    return toolbar ? ToolbarLink : 'a'
  return toolbar && !props.disabled ? ToolbarButton : 'button'
})

const key = useTemplateRef<HTMLElement | ComponentPublicInstance>('key')
defineExpose({
  focus(options?: FocusOptions) {
    const target = key.value
    if (target)
      ('$el' in target ? target.$el : target).focus(options)
  },
})
</script>

<template>
  <div class="st-group-cell" :style="allocation">
    <div class="st-group-cell__clip">
      <component
        :is="element" ref="key" class="st-group-key" :href="is_link ? href : undefined"
        :type="is_link || as === 'output' ? undefined : type" :disabled="as === 'button' ? disabled || undefined : undefined"
        :data-variant="variant" :data-mark="mark || undefined"
        @click="play_click_sound" v-bind="$attrs"
      >
        <StTextureLayer v-if="texture" :texture="texture" />
        <span class="st-group-key__content" :class="contentClass">
          <span class="st-group-key__label-clip">
            <span class="st-group-key__label"><slot /></span>
          </span>
        </span>
      </component>
    </div>
  </div>
</template>
