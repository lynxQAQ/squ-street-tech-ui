import type { FocusOutsideEvent } from 'reka-ui'
import type { HTMLAttributes, InjectionKey, Ref } from 'vue'
import type { StOptionVariant } from '../street-tech-option/types'
import { computed, inject, provide } from 'vue'
import { usePortalTarget } from '../internal/config'
import { default_menu_item_variant, menu_item_variant } from './menu-item-variant'
import { stPortalTargetKey } from './theme'

type PortalTarget = string | HTMLElement

export interface StMenuContentOptions {
  to?: PortalTarget
  viewportClass?: HTMLAttributes['class']
  itemVariant?: StOptionVariant
}

const menu_target: InjectionKey<Readonly<Ref<PortalTarget>>> = Symbol('menu portal target')

// Reka briefly focuses the parent viewport when the pointer crosses its inset frame.
export function keep_submenu_across_frame(event: FocusOutsideEvent) {
  const trigger = event.detail.originalEvent.relatedTarget
  if (
    trigger instanceof HTMLElement
    && trigger.matches('[aria-haspopup="menu"][aria-expanded="true"]')
    && trigger.closest('[role="menu"]') === event.target
  ) {
    event.preventDefault()
  }
}

/** Submenus are portal siblings, including when the root uses a custom target. */
export function useMenuContent(props: StMenuContentOptions, submenu = false) {
  const host_target = usePortalTarget()
  const theme_target = inject(stPortalTargetKey, undefined)
  const parent_target = submenu ? inject(menu_target, undefined) : undefined
  const parent_variant = submenu ? inject(menu_item_variant, undefined) : undefined
  const target = computed(() => props.to ?? parent_target?.value ?? theme_target?.value ?? host_target.value)
  provide(menu_target, target)
  provide(menu_item_variant, computed(() => props.itemVariant ?? parent_variant?.value ?? default_menu_item_variant))
  return target
}
