<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import type { StSurfaceOptions } from '../shared/surface-options'
import type { StOptionVariant } from '../street-tech-option'
import { cn } from '../internal/classes'
import ControlSurface from '../shared/control-surface.vue'
import { surface_defaults } from '../shared/surface-options'
import { StOption } from '../street-tech-option'

withDefaults(defineProps<StSurfaceOptions & {
  title: string
  description?: string
  titleClass?: HTMLAttributes['class']
  descriptionClass?: HTMLAttributes['class']
  interactive?: boolean
  active?: boolean
  variant?: StOptionVariant
}>(), { ...surface_defaults, showDots: undefined, variant: 'diagonal-block' })
</script>

<template>
  <StOption as-child :variant="variant" :contour="contour" :show-dots="showDots" :show-stripes="showStripes">
    <component
      :is="interactive ? 'button' : 'div'"
      :type="interactive ? 'button' : undefined"
      :aria-current="active ? 'true' : undefined"
      class="st-list-row"
    >
      <ControlSurface
        v-if="interactive && (hoverLight || hoverSweep)"
        finish="row" :hover-light="hoverLight" :hover-sweep="hoverSweep"
      />
      <span v-if="$slots.leading" class="st-list-row__leading inline-flex shrink-0 items-center">
        <slot name="leading" />
      </span>
      <span class="flex min-w-0 flex-1 flex-col gap-[2px]">
        <span :class="cn('st-list-row__title truncate', titleClass)">{{ title }}</span>
        <span v-if="description" :class="cn('st-list-row__description truncate text-xs', descriptionClass)">
          {{ description }}
        </span>
      </span>
      <span v-if="$slots.trailing" class="inline-flex shrink-0 items-center text-xs">
        <slot name="trailing" />
      </span>
    </component>
  </StOption>
</template>

<style scoped>
@layer components {
  .st-list-row {
    position: relative;
    isolation: isolate;
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-width: 0;
    min-height: 40px;
    padding: 9px 12px;
    border-radius: var(--st-radius);
    padding-inline-end: var(--option-end-padding, 12px);
    border: 0;
    background: transparent;
    color: var(--row-ink, var(--st-text));
    text-align: start;
    font-size: .875rem;
  }
  button.st-list-row { cursor: pointer; }
  @media (pointer: coarse) {
    button.st-list-row { min-height: 44px; }
  }
  .st-list-row__title { font-weight: var(--row-title-weight, 700); }
  .st-list-row__description { color: var(--st-muted); }
  .st-list-row[aria-current] .st-list-row__description { color: color-mix(in srgb, currentColor 82%, transparent); }
  div.st-list-row:not([aria-current]) { --row-title-weight: 700; --row-idle: var(--st-text); }
  .st-list-row:focus-visible { outline: 2px solid var(--st-accent); outline-offset: 2px; }
}
</style>
