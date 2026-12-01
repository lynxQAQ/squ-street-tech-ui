<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import type { StSurfaceOptions } from '../shared/surface-options'
import type { StNavItemVariant } from './nav-group-context'
import { Primitive } from 'reka-ui'
import { computed, inject } from 'vue'
import { cn } from '../internal/classes'
import ControlSurface from '../shared/control-surface.vue'
import { surface_defaults } from '../shared/surface-options'
import { StOption } from '../street-tech-option'
import { nav_item_variant } from './nav-group-context'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<StSurfaceOptions & {
  class?: HTMLAttributes['class']
  wrapperClass?: HTMLAttributes['class']
  href?: string
  active?: boolean
  compact?: boolean
  variant?: StNavItemVariant
}>(), { ...surface_defaults, showDots: undefined })

const emit = defineEmits<{ click: [event: MouseEvent] }>()

const group_variant = inject(nav_item_variant, undefined)
const item_variant = computed(() => props.variant ?? group_variant?.value ?? 'diagonal-block')
const is_button_surface = computed(() => item_variant.value === 'button')
const surface_finish = computed(() => {
  if (!is_button_surface.value)
    return 'row'
  return props.active ? 'outline' : 'steel'
})
const option_props = computed(() => item_variant.value === 'button'
  ? {}
  : {
      variant: item_variant.value,
      contour: props.contour,
      showDots: props.showDots,
      showStripes: props.showStripes,
    })
const button_class = computed(() => cn(
  'st-nav-item flex w-full items-center gap-2 bg-transparent text-sm',
  is_button_surface.value
    ? 'font-bold text-[color:var(--st-text)] hover:text-[color:var(--st-accent)]'
    : 'text-[color:var(--row-ink)] hover:text-[color:var(--row-ink)]',
  props.compact
    ? 'px-[10px] py-[3px] pe-[var(--option-end-padding,10px)]'
    : 'px-[12px] py-[6px] pe-[var(--option-end-padding,12px)]',
  props.compact && !is_button_surface.value && 'font-normal',
  props.active && 'font-bold',
  props.active && is_button_surface.value && 'text-[color:var(--st-accent)]',
  props.class,
))
</script>

<template>
  <li class="min-w-0" :class="wrapperClass">
    <component :is="is_button_surface ? Primitive : StOption" as-child v-bind="option_props">
      <Primitive
        v-bind="$attrs"
        :as="href === undefined ? 'button' : 'a'"
        :type="href === undefined ? 'button' : undefined"
        :href="href"
        :aria-current="active ? (href === undefined ? 'true' : 'page') : undefined"
        :data-compact="compact || undefined"
        :class="button_class"
        @click="emit('click', $event)"
      >
        <ControlSurface
          v-if="is_button_surface || hoverLight || hoverSweep"
          :finish="surface_finish" :contour="contour"
          :show-dots="showDots" :show-stripes="showStripes"
          :hover-light="hoverLight" :hover-sweep="hoverSweep"
        />
        <span v-if="$slots.leading" class="inline-flex shrink-0 items-center" aria-hidden="true">
          <slot name="leading" />
        </span>
        <span class="min-w-0 flex-1 truncate text-start"><slot /></span>
        <span v-if="$slots.trailing" class="inline-flex shrink-0 items-center">
          <slot name="trailing" />
        </span>
      </Primitive>
    </component>
  </li>
</template>

<style scoped>
@layer components {
  .st-nav-item {
    position: relative;
    isolation: isolate;
    border-radius: var(--st-radius);
    min-height: 40px;
    cursor: pointer;
    text-decoration: none;
  }
  .st-nav-item[data-compact] { min-height: 32px; }
  @media (pointer: coarse) {
    .st-nav-item, .st-nav-item[data-compact] { min-height: 44px; }
  }
  .st-nav-item:focus-visible { outline: 2px solid var(--st-accent); outline-offset: 1px; }
}
</style>
