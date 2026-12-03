import halftone from './halftone.png'
import perforated from './perforated.png'
import rib from './rib.png'
import twill from './twill.png'
import weave from './weave.png'

/** Transparent, seamless ink masks. Tile sizes are expressed in CSS pixels. */
export const st_textures = {
  twill: { label: '细斜纹', src: twill, size: '6px 6px' },
  rib: { label: '双线斜纹', src: rib, size: '9px 9px' },
  weave: { label: '交织格纹', src: weave, size: '6px 6px' },
  perforated: { label: '微孔点阵', src: perforated, size: '6px 6px' },
  halftone: { label: '渐变网点', src: halftone, size: '64px 32px' },
} as const

export type StTexturePreset = keyof typeof st_textures
export type StTextureOptions = {
  /** Coverage of the host. Numbers are pixels, strings accept CSS lengths and percentages. */
  width?: number | string
  height?: number | string
  /** Opacity from 0 to 1. */
  intensity?: number
  /** Size of one repeated tile, independent of coverage. */
  size?: number | string
} & ({ preset: StTexturePreset } | { src: string | Blob } | { image: string })

/** A preset name, asset URL, local file, or a design with coverage and intensity. */
export type StTexture = string | Blob | StTextureOptions
