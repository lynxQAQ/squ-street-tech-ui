import type { InjectionKey, Ref } from 'vue'
import type { StOptionVariant } from '../street-tech-option/types'

export const menu_item_variant: InjectionKey<Readonly<Ref<StOptionVariant>>> = Symbol('menu item variant')
export const default_menu_item_variant = 'accent-bar' satisfies StOptionVariant
