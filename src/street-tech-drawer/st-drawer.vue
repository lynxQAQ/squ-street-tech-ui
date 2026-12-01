<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { computed, inject } from 'vue'
import { DrawerRoot, DrawerDescription, DrawerTitle, DrawerTrigger } from 'vaul-vue'
import DrawerContent from '../internal/DrawerContent.vue'
import { provideStreetTechConfig, usePortalTarget, useVisibleOpenState } from '../internal/config'
import { cn } from '../internal/classes'
import { stPortalTargetKey } from '../shared/theme'
import StTextureLayer from '../st-texture-layer.vue'
import '../theme.css'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<{
  title: string
  description?: string
  hideTitle?: boolean
  dismissible?: boolean
  handleOnly?: boolean
  to?: string | HTMLElement
  class?: HTMLAttributes['class']
  overlayClass?: HTMLAttributes['class']
}>(), { dismissible: true })
const emit = defineEmits<{ 'animation-end': [open: boolean] }>()
const open = defineModel<boolean>('open', { default: false })
const visible_open = useVisibleOpenState(open)
const theme_target = inject(stPortalTargetKey, undefined)
const host_target = usePortalTarget()
const portal_target = computed(() => props.to ?? theme_target?.value ?? host_target.value)
provideStreetTechConfig({ portalTarget: portal_target })
</script>

<template>
  <DrawerRoot
    v-model:open="visible_open" direction="bottom" :dismissible="dismissible" :handle-only="handleOnly"
    :should-scale-background="false" no-body-styles @animation-end="emit('animation-end', $event)"
  >
    <DrawerTrigger v-if="$slots.trigger" as-child>
      <slot name="trigger" />
    </DrawerTrigger>
    <DrawerContent
      v-bind="$attrs"
      :to="portal_target"
      :class="cn('st-drawer st-theme-fallback isolate mx-auto w-full max-w-[750px] border border-[color:var(--st-line)] bg-[var(--st-raised)] text-[color:var(--st-text)]', props.class)"
      :overlay-class="cn('bg-black/65', overlayClass)" :drag-handle="handleOnly"
    >
      <StTextureLayer class="st-drawer__texture" :texture="{ preset: 'twill', intensity: 0.035 }" />
      <div class="st-drawer__inner">
        <header :class="hideTitle && !description ? 'sr-only' : 'st-drawer__header'">
          <DrawerTitle :class="hideTitle ? 'sr-only' : 'text-[1.125rem] font-bold text-[color:var(--st-text)]'">{{ title }}</DrawerTitle>
          <DrawerDescription :class="description ? 'text-[color:var(--st-muted)]' : 'sr-only'">
            {{ description || title }}
          </DrawerDescription>
        </header>
        <slot />
        <footer v-if="$slots.footer" class="st-drawer__footer">
          <slot name="footer" />
        </footer>
      </div>
    </DrawerContent>
  </DrawerRoot>
</template>

<style scoped>
.st-drawer__texture {
  z-index: -1;
}
:global(.st-drawer > [data-slot="drawer-grip"]) {
  width: 36px;
  height: 4px;
  margin-top: 12px;
  background: var(--st-line-bright);
  opacity: 1;
}
.st-drawer__inner {
  display: grid;
  gap: 12px;
  min-width: 0;
  min-height: 0;
  padding: 12px 20px max(16px, var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)));
  overflow-y: auto;
  overscroll-behavior: contain;
}
.st-drawer__header {
  display: grid;
  gap: 4px;
}
.st-drawer__footer {
  --st-group-fill: var(--st-key-fill);
}
</style>
