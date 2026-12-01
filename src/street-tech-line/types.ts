export const st_line_variants = [
  'straight',
  'bridge',
  'z',
  'reverse-z',
  'flick',
  'double',
  'slash-line',
] as const

export type StLineVariant = typeof st_line_variants[number]
