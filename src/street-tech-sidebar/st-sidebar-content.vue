<script setup lang="ts">
import { StScroll } from '../street-tech-scroll'
import StNavGroup from './st-nav-group.vue'

defineProps<{
  navigationLabel?: string
  listLabel?: string
  scrollLabel?: string
}>()
const emit = defineEmits<{ scroll: [event: Event] }>()
</script>

<template>
  <div class="st-sidebar__content">
    <StNavGroup
      v-if="$slots.navigation" class="shrink-0" item-variant="button" :label="navigationLabel"
    >
      <slot name="navigation" />
    </StNavGroup>
    <StNavGroup
      v-if="listLabel" class="min-h-0 flex-auto" :label="listLabel"
      :scroll-label="scrollLabel || listLabel" @scroll="emit('scroll', $event)"
    >
      <slot />
    </StNavGroup>
    <StScroll
      v-else class="min-h-0 flex-auto" :label="scrollLabel" content-class="flex flex-col gap-[20px]"
      @scroll="emit('scroll', $event)"
    >
      <slot />
    </StScroll>
  </div>
</template>

<style scoped>
@layer components {
  .st-sidebar__content {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 10px;
    min-height: 0;
    min-width: 0;
    padding: 10px;
  }
}
</style>
