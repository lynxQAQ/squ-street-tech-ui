<script setup lang="ts">
import type { ContextMenuContentEmits, ContextMenuContentProps } from 'reka-ui'
import type { StMenuContentOptions } from '../shared/menu-content'
import { reactiveOmit } from '@vueuse/core'
import { ContextMenuContent, ContextMenuPortal, useForwardPropsEmits } from 'reka-ui'
import { useMenuContent } from '../shared/menu-content'
import MenuPanel from '../shared/menu-panel.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<ContextMenuContentProps & StMenuContentOptions>(), {
  collisionPadding: 6,
})
const emit = defineEmits<ContextMenuContentEmits>()
const target = useMenuContent(props)
const forwarded = useForwardPropsEmits(reactiveOmit(props, 'to', 'viewportClass', 'itemVariant'), emit)
</script>

<template>
  <ContextMenuPortal :to="target">
    <ContextMenuContent
      v-bind="{ ...$attrs, ...forwarded }"
      class="st-theme-fallback st-menu"
    >
      <MenuPanel :viewport-class="viewportClass">
        <slot />
      </MenuPanel>
    </ContextMenuContent>
  </ContextMenuPortal>
</template>
