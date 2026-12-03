<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { useVModel } from '@vueuse/core'
import { cn } from './classes'

const props = defineProps<{
  defaultValue?: string | number
  modelValue?: string | number
  class?: HTMLAttributes['class']
}>()

const emits = defineEmits<{
  (e: 'update:modelValue', payload: string | number): void
}>()

const modelValue = useVModel(props, 'modelValue', emits, {
  passive: true,
  defaultValue: props.defaultValue,
})
</script>

<template>
  <input
    v-model="modelValue"
    data-slot="input"
    :class="cn(
      'bg-[var(--st-bg)] placeholder:text-[var(--st-muted)] selection:bg-[var(--st-accent-muted)] selection:text-[var(--st-text)] flex items-center',
      'w-full min-w-0 h-[40px] rounded-[4px] border border-[var(--st-line)] bg-transparent px-[10px]',
      'text-[0.875rem] text-[var(--st-text)] transition-[color,box-shadow] outline-none',
      'focus-visible:border-[var(--st-accent)] focus-visible:ring-0 focus-visible:ring-offset-0',
      'file:text-[var(--st-text)] file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium',
      'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-80',
      props.class,
    )"
  >
</template>
