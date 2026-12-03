<script setup lang="ts">
import { Check, Info, PackageOpen, Target, Upload, X } from '@lucide/vue'
import type { StToastVariant } from './types'
import { ToastAction, ToastClose, ToastDescription, ToastRoot, ToastTitle } from 'reka-ui'
import { computed } from 'vue'
import ControlSurface from '../shared/control-surface.vue'
import { StButton } from '../street-tech-button'
import './toast.css'

const props = withDefaults(defineProps<{
  title?: string
  description?: string
  contentClass?: string
  variant?: StToastVariant
  compact?: boolean
  showDots?: boolean
  showStripes?: boolean
  closable?: boolean
  closeLabel?: string
  actionLabel?: string
  actionAltText?: string
  progress?: number
  duration?: number
  type?: 'foreground' | 'background'
}>(), { variant: 'info', showDots: false, closable: true, closeLabel: '关闭提示', type: 'background' })

const emit = defineEmits<{ action: [] }>()
const open = defineModel<boolean>('open', { default: true })
const percent = computed(() => {
  if (props.progress === undefined || !Number.isFinite(props.progress))
    return undefined
  return Math.round(Math.min(100, Math.max(0, props.progress)))
})
const icons = {
  info: Info,
  success: Check,
  error: X,
  mission: Target,
  upload: Upload,
  action: PackageOpen,
}
</script>

<template>
  <ToastRoot
    v-model:open="open" :duration="duration" :type="type"
    class="st-toast" :data-variant="variant" :data-compact="compact || undefined"
    :style="percent !== undefined ? { '--st-toast-progress': `${percent}%` } : undefined"
  >
    <ControlSurface
      finish="steel"
      :show-dots="showDots" :show-stripes="showStripes" :hover-light="false" :hover-sweep="false"
    />
    <span aria-hidden="true" class="st-toast__symbol">
      <slot name="icon">
        <span v-if="variant === 'progress'" class="st-toast__dial" />
        <span v-else-if="variant === 'warning'" class="st-toast__warning">!</span>
        <component :is="icons[variant]" v-else class="st-icon" />
      </slot>
    </span>
    <div class="st-toast__copy" :class="contentClass">
      <ToastTitle v-if="title" class="st-toast__title">
        {{ title }}
      </ToastTitle>
      <ToastDescription v-if="description || $slots.default" class="st-toast__description">
        <slot>{{ description }}</slot>
      </ToastDescription>
      <div v-if="percent !== undefined" class="st-toast__meter">
        <span
          class="st-toast__track" role="progressbar" :aria-label="title"
          :aria-valuenow="percent" :aria-valuemin="0" :aria-valuemax="100"
        />
        <span aria-hidden="true">{{ percent }}%</span>
      </div>
    </div>
    <ToastAction v-if="actionLabel" :alt-text="actionAltText || actionLabel" as-child>
      <StButton size="xs" class="st-toast__action" @click="emit('action')">
        {{ actionLabel }}
      </StButton>
    </ToastAction>
    <ToastClose v-if="closable" as-child>
      <StButton
        class="st-toast__close" size="xs" variant="ghost" :aria-label="closeLabel"
        :hover-sweep="false"
      >
        <X class="st-icon" aria-hidden="true" />
      </StButton>
    </ToastClose>
  </ToastRoot>
</template>
