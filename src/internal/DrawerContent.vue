<script lang="ts" setup>
import type { DialogContentEmits, DialogContentProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { useForwardPropsEmits } from 'reka-ui'
import { DrawerContent, DrawerHandle, DrawerPortal } from 'vaul-vue'
import { cn } from './classes'
import DrawerOverlay from './DrawerOverlay.vue'

defineOptions({
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<DialogContentProps & {
    class?: HTMLAttributes['class']
    overlayClass?: HTMLAttributes['class']
    showOverlay?: boolean
    dragHandle?: boolean
    to: string | HTMLElement
  }>(),
  {
    showOverlay: true,
  },
)
const emits = defineEmits<DialogContentEmits>()

const forwarded = useForwardPropsEmits(reactiveOmit(props, 'class', 'overlayClass', 'showOverlay', 'dragHandle', 'to'), emits)

function focus_drawer(event: Event): void {
  // Vaul cancels automatic focus. Keep focus inside the drawer without opening the soft keyboard.
  const drawer = event.currentTarget
  if (drawer instanceof HTMLElement && !drawer.contains(drawer.ownerDocument.activeElement))
    drawer.focus({ preventScroll: true })
}
</script>

<template>
  <DrawerPortal :to="props.to">
    <DrawerOverlay v-if="props.showOverlay" :class="props.overlayClass" />
    <DrawerContent
      data-slot="drawer-content"
      v-bind="{ ...$attrs, ...forwarded }"
      @open-auto-focus="focus_drawer"
      @scroll.passive.stop
      @wheel.passive.stop
      @touchmove.passive.stop
      :class="cn(
        'group/drawer-content bg-background fixed z-50 flex h-auto flex-col',
        'data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[80vh] data-[vaul-drawer-direction=top]:rounded-b-lg',
        'data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:mt-24 data-[vaul-drawer-direction=bottom]:max-h-[80vh] data-[vaul-drawer-direction=bottom]:rounded-t-lg',
        'data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=right]:sm:max-w-sm',
        'data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-3/4 data-[vaul-drawer-direction=left]:sm:max-w-sm',
        props.class,
      )"
    >
      <component
        :is="props.dragHandle ? DrawerHandle : 'div'"
        data-slot="drawer-grip"
        aria-hidden="true"
        class="bg-muted mx-auto mt-4 hidden h-2 w-[100px] shrink-0 rounded-full group-data-[vaul-drawer-direction=bottom]/drawer-content:block"
      />
      <slot />
    </DrawerContent>
  </DrawerPortal>
</template>
