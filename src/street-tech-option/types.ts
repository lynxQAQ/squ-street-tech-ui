export const st_option_variants = [
  'accent-bar',
  'ink-underline',
  'diagonal-block',
  'graffiti-stamp',
  'text-emphasis',
  'dot-texture',
  'tag-pill',
  'glass-soft',
] as const

export type StOptionVariant = typeof st_option_variants[number]
