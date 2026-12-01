<script setup lang="ts" generic="T extends StTabOption">
import type { StTabOption } from './segment-option'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { ToolbarButton, ToolbarRoot } from 'reka-ui'
import { computed, ref, watchPostEffect } from 'vue'
import { use_ui_sound_effect } from '../internal/use-ui-sound'
import { useSoundSource } from '../internal/config'
import ControlSurface from '../shared/control-surface.vue'
import StMiniButton from '../street-tech-button/st-mini-button.vue'
import '../theme.css'

const props = defineProps<{
  options: readonly T[]
  modelValue?: string
  label: string
  previousLabel: string
  nextLabel: string
}>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
defineSlots<{ default?: (props: { option: T, selected: boolean }) => unknown }>()
const { play: play_selection_sound } = use_ui_sound_effect(useSoundSource('tab'))

const enabled = computed(() => props.options.filter(option => !option.disabled))
function neighbor(direction: -1 | 1) {
  const options = enabled.value
  const index = options.findIndex(option => option.value === props.modelValue)
  if (index < 0)
    return direction === 1 ? options[0] : options[options.length - 1]
  if (options.length > 1)
    return options[(index + direction + options.length) % options.length]
}
const previous = computed(() => neighbor(-1))
const next = computed(() => neighbor(1))

function select_value(value: string): void {
  if (value !== props.modelValue)
    play_selection_sound()
  emit('update:modelValue', value)
}

function select(option: T, event: MouseEvent) {
  if (option.href) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
      return
    event.preventDefault()
  }
  select_value(option.value)
}

const track = ref<HTMLElement>()
watchPostEffect(() => {
  const index = props.options.findIndex(option => option.value === props.modelValue)
  const item = track.value?.children[index] as HTMLElement | undefined
  if (!item || !track.value || track.value.scrollWidth <= track.value.clientWidth)
    return
  const viewport = track.value.getBoundingClientRect()
  const tab = item.getBoundingClientRect()
  if (tab.left < viewport.left)
    track.value.scrollLeft += tab.left - viewport.left
  else if (tab.right > viewport.right)
    track.value.scrollLeft += tab.right - viewport.right
})
</script>

<template>
  <ToolbarRoot class="st-tab-selector st-theme-fallback" :aria-label="label" loop>
    <ToolbarButton
      class="st-tab-selector__step" :aria-label="previousLabel" :title="previousLabel" :disabled="!previous"
      @click="previous && select_value(previous.value)"
    >
      <ChevronLeft aria-hidden="true" />
    </ToolbarButton>
    <div ref="track" class="st-tab-selector__track">
      <StMiniButton
        v-for="option in options" :key="option.value" class="st-tab-selector__item"
        :href="option.href" :label="option.label" :disabled="option.disabled"
        :sound-enabled="false"
        :aria-current="option.href && option.value === modelValue ? 'page' : undefined"
        :aria-pressed="option.href ? undefined : option.value === modelValue"
        @click="select(option, $event)"
      >
        <ControlSurface :finish="option.value === modelValue ? 'paint' : 'steel'" :contour="option.contour" />
        <slot :option="option" :selected="option.value === modelValue">{{ option.label }}</slot>
      </StMiniButton>
    </div>
    <ToolbarButton
      class="st-tab-selector__step" :aria-label="nextLabel" :title="nextLabel" :disabled="!next"
      @click="next && select_value(next.value)"
    >
      <ChevronRight aria-hidden="true" />
    </ToolbarButton>
  </ToolbarRoot>
</template>

<style scoped>
@layer components {
  .st-tab-selector {
    display: inline-flex;
    align-items: stretch;
    min-width: 0;
    max-width: 100%;
    padding: 3px;
    border: var(--st-line-width) solid var(--st-edge);
    border-radius: calc(var(--st-radius) + 4px);
    background: var(--st-key-fill);
    box-shadow: var(--st-key-light), var(--st-shadow);
    overflow: hidden;
  }
  .st-tab-selector__step {
    display: grid;
    place-items: center;
    flex: 0 0 26px;
    color: var(--st-muted);
    cursor: pointer;
  }
  .st-tab-selector__step svg { width: 16px; height: 16px; stroke-width: 3; }
  .st-tab-selector__step:hover { color: var(--st-text); }
  .st-tab-selector__step:disabled { opacity: .4; cursor: default; }
  .st-tab-selector__track {
    min-width: 0;
    display: flex;
    gap: 3px;
    align-items: stretch;
    overflow-x: auto;
    scrollbar-width: none;
    padding: 2px max(6px, calc(var(--st-tab-height, 36px) * .12));
    border-radius: 5px;
    background: var(--st-bg);
  }
  .st-tab-selector__track::-webkit-scrollbar { display: none; }
  .st-tab-selector .st-tab-selector__item {
    position: relative;
    isolation: isolate;
    min-width: var(--st-tab-height, 36px);
    height: var(--st-tab-height, 36px);
    padding-inline: 9px;
    border: 0;
    border-radius: 3px;
    background: transparent;
    box-shadow: none;
  }
  .st-tab-selector__item > .st-surface {
    transform: skewX(-13deg);
    --st-shadow: none;
  }
  .st-tab-selector :focus-visible { outline: 2px solid var(--st-text); outline-offset: -3px; }
}
</style>
