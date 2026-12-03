export const st_img_box_variants = [
  'avatar',
  'badge-avatar',
  'portrait',
  'card-thumb',
  'poster',
  'illustration',
  'gallery',
  'story-cover',
  'preview',
  'hero',
] as const

export type StImgBoxVariant = typeof st_img_box_variants[number]

export interface StImgBoxItem {
  src: string
  alt: string
  fallbackSrc?: string | readonly string[]
}
