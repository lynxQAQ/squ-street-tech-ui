<script setup lang="ts">
import type { HTMLAttributes } from 'vue'

withDefaults(defineProps<{
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  titleClass?: HTMLAttributes['class']
  actionsClass?: HTMLAttributes['class']
}>(), { as: 'h2' })
</script>

<template>
  <div class="st-heading">
    <component :is="as" class="st-heading__title" :class="titleClass">
      <slot />
    </component>
    <div v-if="$slots.actions" class="st-heading__actions" :class="actionsClass">
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
@layer components {
  .st-heading, .st-heading__title, .st-heading__actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .st-heading { width: 100%; justify-content: space-between; }
  .st-heading__title {
    margin: 0;
    min-width: 0;
    font-size: 1rem;
    font-weight: 700;
    line-height: 1.3;
    color: var(--st-text);
    overflow-wrap: anywhere;
  }
  .st-heading__title::before {
    flex: none;
    width: 5px;
    height: .95em;
    border-radius: 999px;
    background: var(--st-accent);
    content: '';
  }
  .st-heading__actions { flex-wrap: wrap; justify-content: flex-end; }
  .st-frame-header .st-heading__title::before { content: none; }
}
</style>
