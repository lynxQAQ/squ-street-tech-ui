<script setup lang="ts">
import type { CSSProperties, HTMLAttributes } from 'vue'
import type { StScrollOrientation, StScrollVariant } from './types'
import { ScrollAreaCorner, ScrollAreaRoot, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaViewport } from 'reka-ui'
import { computed, useTemplateRef, watchEffect } from 'vue'
import { useScrollBottomFade } from '../internal/use-scroll-bottom-fade'
import { useScrollEndSpacer } from '../internal/use-scroll-end-spacer'
import '../theme.css'

const props = withDefaults(defineProps<{
  variant?: StScrollVariant
  orientation?: StScrollOrientation
  fade?: boolean
  fadeSize?: number
  hideScrollbar?: boolean
  label?: string
  viewportClass?: HTMLAttributes['class']
  viewportAttrs?: HTMLAttributes & { [key: `data-${string}`]: string }
  contentClass?: HTMLAttributes['class']
  endSpacer?: boolean | 'always'
}>(), {
  variant: 'slim-rail',
  orientation: 'vertical',
  fade: true,
  fadeSize: 28,
})
const emit = defineEmits<{ scroll: [event: Event] }>()
const rail_axes = computed(() => props.orientation === 'both'
  ? ['vertical', 'horizontal'] as const
  : [props.orientation])
const viewport_ref = useTemplateRef<InstanceType<typeof ScrollAreaViewport>>('viewport_ref')
const { viewport, content, has_more } = useScrollBottomFade()
const natural_content = useTemplateRef<HTMLElement>('natural_content')
const show_end_spacer = useScrollEndSpacer(viewport, natural_content)
watchEffect(() => {
  viewport.value = viewport_ref.value?.viewportElement ?? null
})
const fade_pixels = computed(() => Number.isFinite(props.fadeSize) ? Math.max(0, props.fadeSize) : 28)
const show_fade = computed(() => props.fade && fade_pixels.value > 0 && props.orientation !== 'horizontal' && has_more.value)
// Reka clears both enabled axes when either rail unmounts. Keep the mounted viewport
// and its scroll offsets while applying the requested axes directly.
const viewport_style = computed<CSSProperties>(() => ({
  '--st-scroll-fade-size': `${fade_pixels.value}px`,
  'overflowX': props.orientation === 'vertical' ? 'hidden' : 'scroll',
  'overflowY': props.orientation === 'horizontal' ? 'hidden' : 'scroll',
}))
defineExpose({ viewport })
</script>

<template>
  <ScrollAreaRoot type="auto" class="st-scroll st-theme-fallback" :data-variant="variant">
    <ScrollAreaViewport
      ref="viewport_ref" as-child
      v-bind="viewportAttrs"
      class="st-scroll__viewport" :class="viewportClass"
      :role="label ? 'region' : undefined" :aria-label="label"
      :data-st-scroll-fade="show_fade || undefined"
      :style="viewport_style"
      @scroll.passive="emit('scroll', $event)"
    >
      <div
        ref="content" class="st-scroll__content"
        :class="[orientation !== 'vertical' && 'min-w-fit', !endSpacer && contentClass]"
      >
        <template v-if="endSpacer">
          <div ref="natural_content" class="st-scroll__content" :class="contentClass">
            <slot />
          </div>
          <div v-if="endSpacer === 'always' || show_end_spacer" class="h-[300px] flex-shrink-0" aria-hidden="true" />
        </template>
        <slot v-else />
      </div>
    </ScrollAreaViewport>
    <template v-if="!hideScrollbar">
      <ScrollAreaScrollbar v-for="axis in rail_axes" :key="axis" :orientation="axis" class="st-scroll__rail">
        <ScrollAreaThumb class="st-scroll__thumb" />
      </ScrollAreaScrollbar>
      <ScrollAreaCorner v-if="orientation === 'both'" />
    </template>
  </ScrollAreaRoot>
</template>

<style src="./scroll.css"></style>
