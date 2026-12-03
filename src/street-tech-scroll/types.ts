export const st_scroll_variants = [
  'slim-rail',
  'dot-track',
  'glow-pill',
  'bracket-thumb',
  'ink-line',
  'segment-track',
  'notch-bar',
  'ghost-rail',
] as const

export type StScrollVariant = typeof st_scroll_variants[number]
export type StScrollOrientation = 'vertical' | 'horizontal' | 'both'
