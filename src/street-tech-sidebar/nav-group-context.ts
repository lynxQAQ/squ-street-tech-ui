import type { InjectionKey, Ref } from 'vue'
import type { StOptionVariant } from '../street-tech-option'

export type StNavItemVariant = StOptionVariant | 'button'

export const nav_item_variant: InjectionKey<Readonly<Ref<StNavItemVariant | undefined>>>
  = Symbol('street-tech nav item variant')
