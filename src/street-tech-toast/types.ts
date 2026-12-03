export const st_toast_variants = [
  'info',
  'success',
  'warning',
  'error',
  'mission',
  'upload',
  'progress',
  'action',
] as const

export type StToastVariant = typeof st_toast_variants[number]
export type StToastPosition = 'inline' | 'top-right' | 'top-center' | 'center'
