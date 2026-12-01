const palettes = [
  ['#132a29', '#68c7a4', '#d1ee77'],
  ['#292239', '#ba83ad', '#ffbd89'],
  ['#172639', '#6b9bcf', '#f6d896'],
  ['#31251b', '#bf8351', '#e7d379'],
] as const

/** Original geometric imagery for component examples. */
export function demoImage(key: string, format: 'scene' | 'avatar' | 'portrait' = 'scene'): string {
  const seed = Array.from(key).reduce((sum, character) => sum + character.charCodeAt(0), 0)
  const [base, middle, light] = palettes[seed % palettes.length]!
  const width = format === 'scene' ? 480 : 240
  const height = format === 'portrait' ? 360 : 240
  const image = format === 'scene'
    ? `<circle cx="${300 + seed % 100}" cy="69" r="46" fill="${light}"/><path d="M0 175 88 103 146 151 222 79 333 169 409 125 480 163V240H0Z" fill="${middle}"/><path d="m0 201 146-50 76 26 111-8 147 43v28H0Z" fill="${base}"/><path d="m220 240 22-54 12 4 15 50Z" fill="${light}" opacity=".7"/>`
    : `<circle cx="120" cy="${height / 2 - 22}" r="65" fill="${middle}"/><path d="M30 ${height}q7-120 90-120t90 120Z" fill="${middle}"/><path d="m73 ${height / 2 - 23} 47-48 47 48-47 44Z" fill="${light}"/><path d="m97 ${height / 2 - 20}h46" stroke="${base}" stroke-width="7"/>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0v24" fill="none" stroke="${light}" stroke-opacity=".17"/></pattern></defs><rect width="100%" height="100%" fill="${base}"/><rect width="100%" height="100%" fill="url(#grid)"/>${image}</svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
