<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import type { StTabOption, StTabSelectorSize, StTabSelectorVariant } from './types'
import { useResizeObserver } from '@vueuse/core'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { TabsContent, TabsIndicator, TabsList, TabsRoot, TabsTrigger, ToolbarButton, ToolbarLink, ToolbarRoot } from 'reka-ui'
import { computed, onMounted, onUpdated, ref, useId, useTemplateRef, watchPostEffect } from 'vue'
import { use_ui_sound_effect } from '../internal/use-ui-sound'
import { useSoundSource } from '../internal/config'
import '../theme.css'

const props = withDefaults(defineProps<{
  modelValue: string
  options: readonly StTabOption[]
  label: string
  variant?: StTabSelectorVariant
  showStepNumbers?: boolean
  previousLabel?: string
  nextLabel?: string
  keepPanelsMounted?: boolean
  size?: StTabSelectorSize
  disabled?: boolean
  listClass?: HTMLAttributes['class']
  itemClass?: HTMLAttributes['class']
  panelClass?: HTMLAttributes['class']
}>(), { variant: 'edge-frame', size: 'md', showStepNumbers: true })

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
const { play: play_selection_sound } = use_ui_sound_effect(useSoundSource('tab'), () => !props.disabled)
defineSlots<{
  icon?: (props: { option: StTabOption, selected: boolean }) => unknown
  panel?: (props: { option: StTabOption }) => unknown
  activePanel?: (props: { option: StTabOption }) => unknown
}>()

// Reka includes the value in its DOM IDs. Keep each ARIA reference a single, reversible token.
function tab_token(value: string) {
  return value.replace(/[%\s]/g, encodeURIComponent)
}
const panel_target_id = useId()
function panel_target(value: string) {
  return `${panel_target_id}-${encodeURIComponent(value)}`
}
function panel_target_selector(value: string) {
  return `[id="${panel_target(value)}"]`
}
const selected_token = computed(() => props.modelValue == null ? undefined : tab_token(props.modelValue))

const filled_slider = computed(() =>
  ['segment-pill', 'icon-segment', 'ghost-segment'].includes(props.variant),
)
const has_slider = computed(() =>
  filled_slider.value || props.variant === 'underline-bar' || props.variant === 'rail-tab',
)
const selected_option = computed(() => props.options.find(option => option.value === props.modelValue))
const indicator = useTemplateRef<InstanceType<typeof TabsIndicator>>('indicator')
const is_paged = computed(() => props.variant === 'paged-strip')
const is_route_strip = computed(() => props.variant === 'route-strip')
const orientation = computed(() => props.variant === 'side-nav' || props.variant === 'side-menu' ? 'vertical' : 'horizontal')
const is_route_navigation = computed(() => is_route_strip.value
  || ((props.variant === 'inset-segment' || props.variant === 'side-menu') && props.options.some(option => option.href)))
const frame = computed(() => {
  if (is_paged.value || is_route_strip.value)
    return 'paged-strip'
  if (props.variant === 'inset-segment')
    return 'inset-segment'
})
const viewport = useTemplateRef<HTMLDivElement>('viewport')
const list = useTemplateRef<HTMLElement | InstanceType<typeof TabsList>>('list')
const list_element = computed<HTMLElement | null>(() => {
  const element = list.value
  return element && '$el' in element ? element.$el : element
})
const can_page_left = ref(false)
const can_page_right = ref(false)
const selectable_routes = computed(() => props.options.filter(option => !option.disabled))

function measure_pages() {
  const el = viewport.value
  if (!is_paged.value || !el)
    return
  const bounds = el.getBoundingClientRect()
  const tabs = list_element.value?.getBoundingClientRect()
  can_page_left.value = !!tabs && tabs.left < bounds.left - 1
  can_page_right.value = !!tabs && tabs.right > bounds.right + 1
}

useResizeObserver(() => is_paged.value ? [viewport.value, list_element.value] : [], measure_pages)
function page(direction: number) {
  const el = viewport.value
  if (el)
    el.scrollLeft += direction * el.clientWidth
}

function route_neighbor(direction: -1 | 1) {
  const options = selectable_routes.value
  const index = options.findIndex(option => option.value === props.modelValue)
  if (index < 0)
    return direction === 1 ? options[0] : options[options.length - 1]
  if (options.length > 1)
    return options[(index + direction + options.length) % options.length]
}

const previous_route = computed(() => route_neighbor(-1))
const next_route = computed(() => route_neighbor(1))

function select_value(value: string): void {
  if (value !== props.modelValue)
    play_selection_sound()
  emit('update:modelValue', value)
}

function activate(option: StTabOption, event: MouseEvent) {
  if (props.disabled || option.disabled || event.defaultPrevented)
    return
  if (!is_route_navigation.value) {
    // Reka handles pointer and keyboard input; some assistive tools dispatch only click.
    if (event.detail === 0 && option.value !== props.modelValue)
      select_value(option.value)
    return
  }
  if (option.href) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
      return
    event.preventDefault()
  }
  select_value(option.value)
}

watchPostEffect(() => {
  const el = viewport.value
  if (!frame.value || !el)
    return
  const index = props.options.findIndex(option => option.value === props.modelValue)
  const tab = list_element.value?.children[index]?.getBoundingClientRect()
  const bounds = el.getBoundingClientRect()
  if (tab && tab.left < bounds.left)
    el.scrollLeft += tab.left - bounds.left
  else if (tab && tab.right > bounds.right)
    el.scrollLeft += tab.right - bounds.right
  measure_pages()
})

// ResizeObserver handles resizing. Reordering equal-width tabs only changes their offsets.
function sync_indicator() {
  indicator.value?.updateIndicatorStyle()
}
onMounted(sync_indicator)
onUpdated(sync_indicator)
</script>

<template>
  <component
    :is="is_route_navigation ? ToolbarRoot : TabsRoot"
    v-bind="is_route_navigation ? { 'aria-label': label, loop: true, orientation } : {
      modelValue: selected_token,
      'onUpdate:modelValue': (value: string) => select_value(decodeURIComponent(value)),
      orientation,
    }"
    :data-size="size"
    :data-tab-style="variant"
    class="st-tabs st-theme-fallback"
  >
    <div class="st-tabs__shell" :data-frame="frame">
      <component
        :is="is_route_strip ? ToolbarButton : 'button'"
        v-if="is_paged || is_route_strip" type="button" class="st-tabs__page"
        :aria-label="previousLabel ?? (is_route_strip ? '上一个标签' : '向左翻页')" :title="previousLabel"
        :disabled="disabled || (is_route_strip ? !previous_route : !can_page_left)"
        @click="is_route_strip ? previous_route && select_value(previous_route.value) : page(-1)"
      >
        <ChevronLeft aria-hidden="true" />
      </component>
      <div ref="viewport" :data-variant="variant" class="st-tabs__scroll common-used-scrollbar" @scroll.passive="measure_pages">
        <component :is="is_route_navigation ? 'div' : TabsList" ref="list" :aria-label="is_route_navigation ? undefined : label" class="st-tabs__list" :class="listClass">
          <component
            :is="is_route_navigation
              ? option.href && !disabled && !option.disabled ? ToolbarLink : ToolbarButton
              : TabsTrigger"
            v-for="(option, index) in options"
            :key="option.value"
            v-bind="is_route_navigation ? {
              href: disabled || option.disabled ? undefined : option.href,
              'aria-current': option.href && option.value === modelValue ? 'page' : undefined,
              'aria-pressed': option.href ? undefined : option.value === modelValue,
              'data-state': option.value === modelValue ? 'active' : 'inactive',
            } : { value: tab_token(option.value) }"
            :disabled="disabled || option.disabled || undefined"
            :aria-label="option.hideLabel || option.imageSrc ? option.label : undefined"
            :title="is_route_navigation && option.hideLabel ? option.label : undefined"
            :data-value="option.value"
            :data-image="option.imageSrc ? '' : undefined"
            class="st-tabs__tab" :class="itemClass"
            @click="activate(option, $event)"
          >
            <span
              v-if="!has_slider"
              class="st-tabs__plate"
              aria-hidden="true"
            >
              <img v-if="option.imageSrc" :src="option.imageSrc" alt="" draggable="false">
            </span>
            <img v-if="has_slider && option.imageSrc" class="st-tabs__thumbnail" :src="option.imageSrc" alt="" draggable="false">
            <span v-if="variant === 'step-switch' && showStepNumbers" class="st-tabs__step" aria-hidden="true">
              {{ index + 1 }}
            </span>
            <span v-if="variant === 'section-card' && showStepNumbers" class="st-tabs__index" aria-hidden="true">
              /{{ String(index + 1).padStart(2, '0') }}
            </span>
            <span v-if="$slots.icon || option.iconClass" class="st-tabs__icon" aria-hidden="true">
              <slot name="icon" :option="option" :selected="modelValue === option.value">
                <i class="iconfont" :class="option.iconClass" />
              </slot>
            </span>
            <span v-if="!is_route_navigation || !option.hideLabel" class="st-tabs__label" :class="{ 'sr-only': option.hideLabel || option.imageSrc }">{{ option.label }}</span>
            <span v-if="option.badge != null" class="st-tabs__badge">{{ option.badge }}</span>
          </component>
          <span
            v-if="has_slider && selected_option"
            class="st-tabs__track"
            :data-disabled="disabled || selected_option.disabled || undefined"
            aria-hidden="true"
          >
            <TabsIndicator ref="indicator" as="span" class="st-tabs__indicator">
              <span v-if="filled_slider" class="st-tabs__plate" />
            </TabsIndicator>
          </span>
        </component>
      </div>
      <component
        :is="is_route_strip ? ToolbarButton : 'button'"
        v-if="is_paged || is_route_strip" type="button" class="st-tabs__page"
        :aria-label="nextLabel ?? (is_route_strip ? '下一个标签' : '向右翻页')" :title="nextLabel"
        :disabled="disabled || (is_route_strip ? !next_route : !can_page_right)"
        @click="is_route_strip ? next_route && select_value(next_route.value) : page(1)"
      >
        <ChevronRight aria-hidden="true" />
      </component>
    </div>
    <template v-if="!is_route_navigation && $slots.activePanel && selected_option">
      <TabsContent
        v-for="option in options" :key="option.value" :value="tab_token(option.value)"
        force-mount :hidden="option.value !== modelValue"
        class="st-tabs__panel" :class="panelClass"
      >
        <div :id="panel_target(option.value)" class="contents" />
      </TabsContent>
      <!-- A single form can move between accessible tab panels without remounting. -->
      <Teleport defer :to="panel_target_selector(selected_option.value)">
        <slot name="activePanel" :option="selected_option" />
      </Teleport>
    </template>
    <template v-else-if="!is_route_navigation && $slots.panel">
      <TabsContent
        v-for="option in options" :key="option.value" :value="tab_token(option.value)"
        :force-mount="keepPanelsMounted"
        v-bind="keepPanelsMounted ? { hidden: option.value !== modelValue } : {}"
        class="st-tabs__panel" :class="panelClass"
      >
        <slot name="panel" :option="option" />
      </TabsContent>
    </template>
  </component>
</template>

<style scoped src="./tabs.css"></style>

<style scoped src="./extended.css"></style>
<style scoped src="./framed-tabs.css"></style>
