<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import StTextureLayer from '../st-texture-layer.vue'
import '../theme.css'
import './menu.css'

defineProps<{ viewportClass?: HTMLAttributes['class'] }>()
</script>

<template>
  <section class="st-menu__panel st-theme-fallback">
    <StTextureLayer class="st-menu__texture" texture="twill" />
    <div class="st-menu__viewport common-used-scrollbar" :class="viewportClass">
      <slot />
    </div>
  </section>
</template>
