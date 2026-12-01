<script setup lang="ts">
import type { CheckboxRootProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { CheckboxIndicator, CheckboxRoot, injectCheckboxGroupRootContext } from 'reka-ui'
import { computed, useTemplateRef, watch } from 'vue'

const props = defineProps<Pick<CheckboxRootProps, 'id' | 'disabled' | 'name' | 'required' | 'value'> & {
  indicatorClass?: HTMLAttributes['class']
}>()
const checked = defineModel<boolean | 'indeterminate'>({ default: false })
const group = injectCheckboxGroupRootContext(null)
const field = useTemplateRef<HTMLInputElement>('formField')
// Reka serializes structured values into multiple named fields when checked.
const structured_value = computed(() => props.value !== null && typeof props.value === 'object')

watch(() => checked.value === true, () => {
  if (!field.value?.form)
    return
  field.value.dispatchEvent(new Event('input', { bubbles: true }))
  field.value.dispatchEvent(new Event('change', { bubbles: true }))
}, { flush: 'post' })

function focus_checkbox(event: FocusEvent) {
  const input = event.currentTarget as HTMLInputElement
  input.closest<HTMLElement>('[role="checkbox"]')?.focus()
}
</script>

<template>
  <CheckboxRoot
    :id="props.id" v-model="checked" :disabled="props.disabled"
    :name="structured_value && checked === true ? props.name : undefined"
    :required="props.required" :value="props.value" class="st-check"
  >
    <CheckboxIndicator class="st-check__mark" :class="indicatorClass" aria-hidden="true" />
    <input
      v-if="!group && (props.required || props.name)" ref="formField" type="checkbox"
      :name="structured_value ? undefined : props.name" :value="props.value ?? 'on'"
      :checked="checked === true" :indeterminate="checked === 'indeterminate'"
      :required="props.required" :disabled="props.disabled" class="st-check__field"
      tabindex="-1" aria-hidden="true" @focus="focus_checkbox"
    >
  </CheckboxRoot>
</template>

<style scoped>
@layer components {
  .st-check {
    position: relative;
    display: inline-grid;
    flex: none;
    width: var(--st-height-xs);
    height: var(--st-height-xs);
    padding: 0;
    place-items: center;
    border: var(--st-line-width) solid var(--st-line-bright);
    border-radius: calc(var(--st-radius) * .55);
    color: var(--st-on-accent);
    background: var(--st-key-fill);
    box-shadow: var(--st-key-light);
    cursor: pointer;
    vertical-align: middle;
  }
  .st-check:not(:disabled):hover { border-color: var(--st-accent); }
  .st-check:focus-visible { outline: 2px solid var(--st-accent); outline-offset: 3px; }
  .st-check:disabled { opacity: .5; cursor: not-allowed; }
  .st-check__field {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    pointer-events: none;
  }
  .st-check[data-state="checked"], .st-check[data-state="indeterminate"] {
    border-color: var(--st-accent);
    background: var(--st-accent);
  }
  .st-check__mark {
    width: 12px;
    height: 7px;
    border-inline-start: 2px solid currentColor;
    border-bottom: 2px solid currentColor;
    transform: translateY(-1px) rotate(-45deg);
  }
  .st-check[data-state="indeterminate"] .st-check__mark {
    height: 0;
    border-inline-start: 0;
    transform: none;
  }
}
</style>
