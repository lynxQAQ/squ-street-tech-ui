<script setup lang="ts">
import { Lightbulb, Settings } from '@lucide/vue'
import type { StBubbleSide, StBubbleStatus, StBubbleVariant } from './types'
import '../theme.css'
import './bubble.css'

withDefaults(defineProps<{
  variant?: StBubbleVariant
  side?: StBubbleSide
  status?: StBubbleStatus
  label?: string
  replyTo?: string
}>(), { variant: 'speech', side: 'incoming', status: 'online' })
</script>

<template>
  <div
    class="st-theme-fallback st-bubble" :data-variant="variant" :data-side="side"
    :data-status="variant === 'status' ? status : undefined"
    :role="variant === 'status' ? 'status' : undefined"
  >
    <div v-if="$slots.avatar" class="st-bubble__avatar">
      <slot name="avatar" />
    </div>
    <component :is="variant === 'quote' ? 'blockquote' : 'div'" class="st-bubble__plate">
      <span v-if="variant === 'quote'" class="st-bubble__mark" aria-hidden="true">“</span>
      <span v-if="variant === 'status'" class="st-bubble__lamp" aria-hidden="true" />
      <span
        v-if="$slots.icon || variant === 'system' || variant === 'tip'"
        class="st-bubble__icon" aria-hidden="true"
      >
        <slot name="icon">
          <component :is="variant === 'tip' ? Lightbulb : Settings" class="st-icon" aria-hidden="true" />
        </slot>
      </span>
      <div
        v-if="$slots.default || label || variant === 'status' || (variant === 'reply' && replyTo)"
        class="st-bubble__content"
      >
        <blockquote v-if="variant === 'reply' && replyTo" class="st-bubble__reply">
          <span aria-hidden="true">↳</span> {{ replyTo }}
        </blockquote>
        <strong v-if="label" class="st-bubble__label">{{ label }}</strong>
        <slot>{{ variant === 'status' ? status : '' }}</slot>
      </div>
      <span v-if="variant === 'quote'" class="st-bubble__mark" aria-hidden="true">”</span>
    </component>
  </div>
</template>
