<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import type { StNavItemVariant } from './nav-group-context'
import { provide, toRef } from 'vue'
import { cn } from '../internal/classes'
import { StScroll } from '../street-tech-scroll'
import { nav_item_variant } from './nav-group-context'

const props = defineProps<{
  label?: string
  scrollLabel?: string
  listClass?: HTMLAttributes['class']
  itemVariant?: StNavItemVariant
}>()
const emit = defineEmits<{ scroll: [event: Event] }>()
provide(nav_item_variant, toRef(props, 'itemVariant'))
</script>

<template>
  <nav :aria-label="label" class="st-nav-group" :class="{ 'flex min-h-0 flex-col': scrollLabel }">
    <div v-if="label || $slots.actions" class="st-nav-group__heading">
      <span v-if="label" class="st-nav-group__label">{{ label }}</span>
      <span aria-hidden="true" class="h-px min-w-[8px] flex-1 bg-[var(--st-line)]" />
      <slot name="actions" />
    </div>
    <component
      :is="scrollLabel ? StScroll : 'div'"
      v-bind="scrollLabel ? { label: scrollLabel } : {}"
      :class="scrollLabel ? 'min-h-0 flex-auto' : 'space-y-0'"
      @scroll="emit('scroll', $event)"
    >
      <ul :class="cn('m-0 flex list-none flex-col gap-[4px] p-0', listClass)">
        <slot />
      </ul>
    </component>
  </nav>
</template>

<style scoped>
@layer components {
  .st-nav-group { min-width: 0; }
  .st-nav-group__heading, .st-nav-group__label { display: flex; align-items: center; gap: 8px; }
  .st-nav-group__heading { flex: none; padding-block: 10px; }
  .st-nav-group__label {
    color: var(--st-muted);
    font-size: .875rem;
    font-weight: 700;
    overflow-wrap: anywhere;
  }

}
</style>
