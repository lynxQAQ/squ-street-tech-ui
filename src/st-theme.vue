<script setup lang="ts">
import type { StThemePreset } from './shared/theme'
import { provide, ref } from 'vue'
import { stPortalTargetKey } from './shared/theme'
import './theme.css'

withDefaults(defineProps<{ preset?: StThemePreset }>(), { preset: 'project' })

const target = ref<HTMLElement | null>(null)
provide(stPortalTargetKey, target)
</script>

<template>
  <div ref="target" class="st-theme" :data-st-preset="preset">
    <slot />
  </div>
</template>
