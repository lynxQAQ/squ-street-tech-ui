<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import type { StDialogVariant } from './types'
import { computed, inject, useId, useTemplateRef } from 'vue'
import { DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui'
import { X } from '@lucide/vue'
import {
  provideStreetTechConfig,
  usePortalTarget,
  useVisibleOpenState,
} from '../internal/config'
import { cn } from '../internal/classes'
import { stPortalTargetKey } from '../shared/theme'
import StTextureLayer from '../st-texture-layer.vue'
import { StButtonGroup, StButtonGroupItem } from '../street-tech-button'
import { StScroll } from '../street-tech-scroll'
import '../theme.css'
import './dialog.css'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<{
  id?: string
  title: string
  description?: string
  descriptionClass?: HTMLAttributes['class']
  variant?: StDialogVariant
  fullscreen?: boolean
  scrollable?: boolean
  scrollEndSpacer?: boolean
  focusHeaderOnOpen?: boolean
  closable?: boolean
  closeLabel?: string
  cancelLabel?: string
  confirmLabel?: string
  confirmDisabled?: boolean
  closeOnOutsideClick?: boolean
  fade?: boolean
  to?: string | HTMLElement
  class?: HTMLAttributes['class']
  overlayClass?: HTMLAttributes['class']
  headerClass?: HTMLAttributes['class']
  bodyClass?: HTMLAttributes['class']
  viewportAttrs?: HTMLAttributes & { [key: `data-${string}`]: string }
  footerClass?: HTMLAttributes['class']
}>(), { variant: 'plain', scrollable: true, closable: true, closeLabel: '关闭弹窗', closeOnOutsideClick: true, fade: true })
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ confirm: [] }>()
const generated_id = useId()
const header_element = useTemplateRef<HTMLElement>('header_element')
const content_id = computed(() => props.id || `st-dialog-${generated_id}`)
const scroll_attrs = computed(() => ({ 'data-mobile-scroll-region': '', ...props.viewportAttrs }))
const theme_target = inject(stPortalTargetKey, undefined)
const host_target = usePortalTarget()
const portal_target = computed(() => props.to ?? theme_target?.value ?? host_target.value)
const visible_open = useVisibleOpenState(open)
provideStreetTechConfig({ portalTarget: portal_target })

function close() {
  open.value = false
}

function focusHeader() {
  header_element.value?.focus({ preventScroll: true })
}

function handle_open_auto_focus(event: Event) {
  if (props.focusHeaderOnOpen && header_element.value) {
    event.preventDefault()
    focusHeader()
  }
}

defineExpose({ focusHeader })
</script>

<template>
  <DialogRoot v-model:open="visible_open">
    <DialogTrigger v-if="$slots.trigger" as-child :aria-controls="visible_open ? content_id : undefined">
      <slot name="trigger" />
    </DialogTrigger>
    <DialogPortal :to="portal_target">
      <DialogOverlay
        :class="cn('st-dialog-scrim fixed inset-0 z-50 touch-none overflow-hidden bg-transparent bg-[image:var(--st-dialog-scrim)] backdrop-blur-[5px]', overlayClass)"
        @click.stop.prevent @scroll.passive.stop @wheel.passive.stop @touchmove.passive.stop
      />
      <DialogContent
        as-child
        v-bind="description ? $attrs : { 'aria-describedby': undefined, ...$attrs }"
        :id="content_id"
        :class="cn(
          'st-dialog fixed left-1/2 z-50 flex -translate-x-1/2 -translate-y-1/2 overscroll-contain flex-col gap-[var(--st-dialog-gap)] rounded-[var(--st-dialog-radius)] border-0 bg-transparent shadow-none',
          fullscreen
            ? 'left-0 top-[var(--mobile-visual-viewport-offset-top,0px)] h-[var(--mobile-visual-viewport-height,100dvh)] w-full max-w-none translate-x-0 translate-y-0 rounded-none px-[var(--st-dialog-gap)]'
            : 'top-[calc(var(--mobile-visual-viewport-offset-top,0px)_+_var(--mobile-visual-viewport-height,100dvh)_/_2)] w-[min(29rem,calc(100%_-_24px))] max-w-[calc(100%_-_24px)] p-[var(--st-dialog-gap)]',
          props.class,
        )"
        @pointer-down-outside="!closeOnOutsideClick && $event.preventDefault()"
        @open-auto-focus="handle_open_auto_focus"
      >
        <section class="st-theme-fallback" :data-layout="variant" :data-fullscreen="fullscreen ? '' : undefined" :data-closable="closable ? '' : undefined">
          <StTextureLayer class="st-dialog__texture" texture="twill" />
          <header ref="header_element" :tabindex="focusHeaderOnOpen ? -1 : undefined" class="st-dialog__header" :class="headerClass">
            <div class="st-dialog__heading">
              <slot name="header-start" />
              <DialogTitle class="st-dialog__title">
                <slot name="header">{{ title }}</slot>
              </DialogTitle>
            </div>
            <button v-if="closable" type="button" class="st-dialog__close" :aria-label="closeLabel" @click="close">
              <X class="st-icon" aria-hidden="true" />
            </button>
            <slot name="header-details" />
          </header>
          <div class="st-dialog__well">
            <component
              :is="scrollable ? StScroll : 'div'"
              v-bind="scrollable
                ? { label: title, fade, endSpacer: scrollEndSpacer, viewportAttrs: scroll_attrs, contentClass: ['st-dialog__body', bodyClass] }
                : { class: ['st-dialog__body st-dialog__body--fixed', bodyClass] }"
            >
              <DialogDescription v-if="description" class="st-dialog__description" :class="descriptionClass">{{ description }}</DialogDescription>
              <slot />
            </component>
          </div>
          <footer v-if="$slots.footer || cancelLabel || confirmLabel" class="st-dialog__footer" :class="footerClass">
            <slot name="footer" :close="close">
              <StButtonGroup label="弹窗操作" :height="44">
                <StButtonGroupItem v-if="cancelLabel" @click="close">{{ cancelLabel }}</StButtonGroupItem>
                <StButtonGroupItem v-if="confirmLabel" variant="primary" :disabled="confirmDisabled" @click="emit('confirm')">
                  {{ confirmLabel }}
                </StButtonGroupItem>
              </StButtonGroup>
            </slot>
          </footer>
          <slot name="floating" />
        </section>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
