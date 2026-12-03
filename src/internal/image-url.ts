export function normalize_image_src(value: null | string | undefined): string {
  return typeof value === 'string' ? value.trim() : ''
}
