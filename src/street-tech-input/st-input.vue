<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import Input from '../internal/Input.vue'

defineOptions({ inheritAttrs: false })
const props = defineProps<{
  modelValue?: string | number
  defaultValue?: string | number
  invalid?: boolean
  disabled?: boolean
  class?: HTMLAttributes['class']
  wrapperStyle?: HTMLAttributes['style']
  inputClass?: HTMLAttributes['class']
}>()
const emit = defineEmits<{ 'update:modelValue': [value: string | number] }>()
</script>

<template>
  <div class="st-input" :class="props.class" :style="wrapperStyle" :data-disabled="disabled || undefined">
    <span v-if="$slots.leading" class="st-input__accessory"><slot name="leading" /></span>
    <Input
      class="st-input__field flex-1 h-[var(--st-height-md)] p-0 border-0 rounded-none
        outline-none bg-transparent text-[color:var(--st-text)] shadow-none pointer-coarse:text-[length:max(16px,1rem)]
        placeholder:text-[color:var(--st-muted)] selection:bg-[var(--st-accent)]
        selection:text-[color:var(--st-on-accent)]"
      :class="inputClass"
      :model-value="modelValue"
      :default-value="defaultValue"
      :disabled="disabled"
      :aria-invalid="invalid || undefined"
      v-bind="$attrs"
      @update:model-value="emit('update:modelValue', $event)"
    />
    <span v-if="$slots.trailing" class="st-input__accessory"><slot name="trailing" /></span>
  </div>
</template>

<style scoped>
@layer components {
  .st-input {
    --field-line: var(--st-line);
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    padding-inline: 12px;
    border: var(--st-line-width) solid var(--field-line);
    border-radius: var(--st-radius);
    background: var(--st-panel);
    color: var(--st-text);
    transition: border-color 140ms ease;
  }

  .st-input:where(:not([data-disabled]):hover) { --field-line: var(--st-line-bright); }
  .st-input:focus-within { --field-line: var(--st-accent); }
  .st-input:has([aria-invalid="true"]) { --field-line: var(--st-danger); }
  @media (pointer: coarse) {
    .st-input { min-height: 44px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .st-input { transition: none; }
  }
  .st-input[data-disabled] { opacity: .52; }
  .st-input__accessory {
    display: inline-flex;
    flex: none;
    align-items: center;
    color: var(--st-muted);
  }
}
</style>
