import type { StContourOptions } from './contour'

export interface StSurfaceOptions {
  contour?: StContourOptions
  showDots?: boolean
  showStripes?: boolean
  hoverLight?: boolean
  hoverSweep?: boolean
}

export const surface_defaults = {
  showDots: false,
  showStripes: false,
  hoverLight: true,
  hoverSweep: false,
} as const

export function surface_print(dots: boolean, stripes: boolean) {
  if (dots)
    return stripes ? 'both' : 'dots'
  return stripes ? 'stripes' : 'none'
}
