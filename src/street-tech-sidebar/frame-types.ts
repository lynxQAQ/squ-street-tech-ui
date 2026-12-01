export const st_frame_variants = [
  'frame-dock',
  'split-plate',
  'rail-shell',
  'bracket-panel',
  'notch-stack',
  'edge-bay',
] as const

export type StFrameVariant = typeof st_frame_variants[number]
