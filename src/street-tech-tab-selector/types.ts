export const st_tab_variants = [
  'edge-frame',
  'segment-pill',
  'neon-block',
  'slash-tab',
  'underline-bar',
  'rail-tab',
  'chip-switch',
  'card-tab',
  'bracket-tab',
  'step-switch',
  'side-nav',
  'side-menu',
  'icon-segment',
  'badge-tab',
  'ghost-segment',
  'paged-strip',
  'inset-segment',
  'route-strip',
  'section-card',
] as const

export type StTabSelectorVariant = typeof st_tab_variants[number]
export type StTabSelectorSize = 'xs' | 'sm' | 'md' | 'lg'

export interface StTabOption {
  value: string
  label: string
  href?: string
  disabled?: boolean
  badge?: string | number
  imageSrc?: string
  iconClass?: string
  hideLabel?: boolean
}
