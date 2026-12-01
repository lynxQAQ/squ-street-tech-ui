<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'
import type { ContextMenuSubTriggerProps } from 'reka-ui'
import type { StOptionVariant } from '../street-tech-option'
import { reactiveOmit } from '@vueuse/core'
import { ContextMenuSubTrigger, useForwardProps } from 'reka-ui'
import { inject } from 'vue'
import { default_menu_item_variant, menu_item_variant } from '../shared/menu-item-variant'
import { StOption } from '../street-tech-option'

const props = defineProps<ContextMenuSubTriggerProps & { variant?: StOptionVariant }>()
const inherited_variant = inject(menu_item_variant, undefined)
const forwarded = useForwardProps(reactiveOmit(props, 'variant'))
</script>

<template>
  <StOption as-child :variant="variant ?? inherited_variant ?? default_menu_item_variant">
    <ContextMenuSubTrigger
      v-bind="forwarded" class="st-menu__item" :class="{ 'st-menu__item--submenu': !asChild }"
    >
      <slot v-if="asChild" />
      <template v-else>
        <slot />
        <ChevronRight class="st-icon st-menu__arrow" aria-hidden="true" />
      </template>
    </ContextMenuSubTrigger>
  </StOption>
</template>
