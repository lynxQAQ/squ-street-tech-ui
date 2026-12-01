<script setup lang="ts">
import type { DropdownMenuContentEmits, DropdownMenuContentProps } from 'reka-ui'
import type { StMenuContentOptions } from '../shared/menu-content'
import { reactiveOmit } from '@vueuse/core'
import { DropdownMenuContent, DropdownMenuPortal, useForwardPropsEmits } from 'reka-ui'
import { useMenuContent } from '../shared/menu-content'
import MenuPanel from '../shared/menu-panel.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<DropdownMenuContentProps & StMenuContentOptions>(), {
  align: 'start',
  sideOffset: 5,
  collisionPadding: 6,
})
const emit = defineEmits<DropdownMenuContentEmits>()
const target = useMenuContent(props)
const forwarded = useForwardPropsEmits(reactiveOmit(props, 'to', 'viewportClass', 'itemVariant'), emit)
</script>

<template>
  <DropdownMenuPortal :to="target">
    <DropdownMenuContent
      v-bind="{ ...$attrs, ...forwarded }"
      class="st-theme-fallback st-menu"
    >
      <MenuPanel :viewport-class="viewportClass">
        <slot />
      </MenuPanel>
    </DropdownMenuContent>
  </DropdownMenuPortal>
</template>
