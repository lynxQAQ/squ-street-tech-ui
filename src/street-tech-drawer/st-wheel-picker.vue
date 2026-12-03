<script setup lang="ts">
import type { StWheelOption } from './types'
import { computed, useId, useTemplateRef, watch } from 'vue'
import '../theme.css'

const props = defineProps<{ label: string, options: readonly StWheelOption[] }>()
const model = defineModel<number>({ required: true })
const viewport = useTemplateRef<HTMLElement>('viewport')
const id = useId()
const row_height = 44
const selected_index = computed(() => props.options.findIndex(option => option.value === model.value))

function index_at_center(element: HTMLElement): number {
  return Math.round(element.scrollTop / row_height)
}

watch([viewport, selected_index, () => props.options], ([element, index]) => {
  if (element && index >= 0 && index_at_center(element) !== index)
    element.scrollTop = index * row_height
}, { flush: 'post' })

function scroll_to_option(index: number): void {
  const option = props.options[index]
  if (!option || !viewport.value)
    return
  viewport.value.scrollTop = index * row_height
  model.value = option.value
}

function select_center(event: Event): void {
  const element = event.currentTarget as HTMLElement
  // Hidden or unmounted viewports can report zero while the drawer is closing.
  if (!element.clientHeight)
    return
  const option = props.options[index_at_center(element)]
  if (option)
    model.value = option.value
}

function move_selection(event: KeyboardEvent): void {
  const index = Math.max(0, selected_index.value)
  const targets: Record<string, number> = {
    ArrowUp: index - 1,
    ArrowDown: index + 1,
    PageUp: index - 5,
    PageDown: index + 5,
    Home: 0,
    End: props.options.length - 1,
  }
  if (!Object.prototype.hasOwnProperty.call(targets, event.key))
    return
  event.preventDefault()
  scroll_to_option(Math.min(props.options.length - 1, Math.max(0, targets[event.key]!)))
}
</script>

<template>
  <div class="st-wheel st-theme-fallback" :style="{ '--st-wheel-row': row_height + 'px' }">
    <div :id="`${id}-label`" class="st-wheel__label">{{ label }}</div>
    <div class="st-wheel__frame" data-vaul-no-drag>
      <div
        ref="viewport" class="st-wheel__viewport" role="listbox" tabindex="0"
        :aria-labelledby="`${id}-label`"
        :aria-activedescendant="selected_index < 0 ? undefined : `${id}-option-${model}`"
        @scroll.passive="select_center" @keydown="move_selection"
      >
        <div class="st-wheel__track" role="presentation">
          <div
            v-for="(option, index) in options" :id="`${id}-option-${option.value}`"
            :key="option.value" class="st-wheel__option" role="option" :aria-selected="option.value === model"
            @click="scroll_to_option(index)"
          >
            {{ option.label }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.st-wheel { min-width: 0; text-align: center; }
.st-wheel__label { margin-block-end: 4px; color: var(--st-muted); font-size: .75rem; font-weight: 600; }
.st-wheel__frame {
  --st-wheel-edge: calc(var(--st-wheel-row) * 2);
  position: relative;
  border-radius: var(--st-radius);
  background: var(--st-panel);
}
.st-wheel__frame::before {
  position: absolute;
  inset: var(--st-wheel-edge) 4px;
  border: 1px solid var(--st-line);
  border-radius: 6px;
  background: var(--st-raised);
  pointer-events: none;
  content: '';
}
.st-wheel__viewport {
  position: relative;
  height: calc(var(--st-wheel-row) + var(--st-wheel-edge) * 2);
  overflow-y: auto;
  overscroll-behavior-y: contain;
  scroll-snap-type: y mandatory;
  scrollbar-width: none;
  touch-action: pan-y;
  border-radius: inherit;
}
.st-wheel__viewport:focus-visible { outline: 2px solid var(--st-accent); outline-offset: 2px; }
.st-wheel__track { padding-block: var(--st-wheel-edge); }
.st-wheel__option {
  display: grid;
  place-items: center;
  height: var(--st-wheel-row);
  scroll-snap-align: center;
  color: var(--st-muted);
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  user-select: none;
}
.st-wheel__option[aria-selected="true"] { color: var(--st-text); font-weight: 750; }
@media (max-height: 480px) {
  .st-wheel__frame { --st-wheel-edge: var(--st-wheel-row); }
}
</style>
