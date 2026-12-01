<script setup lang="ts">
import { ToolbarRoot } from 'reka-ui'
import './compact-buttons.css'

defineProps<{ label: string }>()
</script>

<template>
  <ToolbarRoot class="st-button-bar common-used-scrollbar" :aria-label="label" loop>
    <slot />
  </ToolbarRoot>
</template>
