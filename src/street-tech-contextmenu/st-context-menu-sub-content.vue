<script setup lang="ts">
import type { ContextMenuSubContentEmits, ContextMenuSubContentProps } from 'reka-ui'
import type { StMenuContentOptions } from '../shared/menu-content'
import { reactiveOmit } from '@vueuse/core'
import { ContextMenuPortal, ContextMenuSubContent, useForwardPropsEmits } from 'reka-ui'
import { keep_submenu_across_frame, useMenuContent } from '../shared/menu-content'
import MenuPanel from '../shared/menu-panel.vue'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ContextMenuSubContentProps & StMenuContentOptions>(), {
  sideOffset: 14,
  alignOffset: -14,
  collisionPadding: 6,
})
const emit = defineEmits<ContextMenuSubContentEmits>()
const target = useMenuContent(props, true)
const forwarded = useForwardPropsEmits(reactiveOmit(props, 'to', 'viewportClass', 'itemVariant'), emit)
</script>

<template>
  <ContextMenuPortal :to="target">
    <ContextMenuSubContent
      v-bind="{ ...$attrs, ...forwarded }" class="st-theme-fallback st-menu"
      @focus-outside="keep_submenu_across_frame"
    >
      <MenuPanel :viewport-class="viewportClass">
        <slot />
      </MenuPanel>
    </ContextMenuSubContent>
  </ContextMenuPortal>
</template>
