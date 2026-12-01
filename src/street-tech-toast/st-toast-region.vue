<script setup lang="ts">
import type { StToastPosition } from './types'
import { ToastProvider, ToastViewport } from 'reka-ui'
import '../theme.css'
import './toast.css'

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<{
  position?: StToastPosition
  duration?: number
  label?: string
}>(), { position: 'top-right', duration: 5000, label: '通知' })
</script>

<template>
  <ToastProvider :duration="duration" :label="label">
    <slot />
    <ToastViewport
      class="st-theme-fallback st-toast-region common-used-scrollbar"
      :data-position="position" :label="`${label} ({hotkey})`" v-bind="$attrs"
    />
  </ToastProvider>
</template>
