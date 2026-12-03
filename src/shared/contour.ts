export interface StContourOptions {
  /** Amount of corner asymmetry and long-edge variation, from 0 to 1. */
  intensity?: number
  /** Total number of optional edge notches, from 0 to 6. */
  points?: number
  /** A stable integer identifier for this outline. */
  seed?: number
}

function finite_or(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) ? value : fallback
}

function decimal(value: number): number {
  return Math.round(value * 100) / 100
}

function seeded_random(seed: number) {
  let state = Math.imul(Math.round(seed), 0x9E3779B1)
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 0x100000000
  }
}

function edge_notches(count: number, intensity: number, random: () => number, top: boolean) {
  const vertices: string[] = []
  // Reserve the end fifths for the chamfers and keep the bends in order.
  const interval = 60 / Math.max(1, count)
  for (let i = 0; i < count; i++) {
    const start = decimal(20 + interval * (i + random() * 0.3))
    const width = interval * (0.32 + random() * 0.3)
    const x = (fraction: number) =>
      `calc(${start}% + min(${decimal(width * fraction)}%, ${decimal(width * fraction * 1.5)}px))`
    const depth = decimal((1.2 + random() * 1.6) * intensity)
    const inset = top ? `${depth}px` : `calc(100% - ${depth}px)`
    const baseline = top ? '0' : '100%'
    vertices.push(
      `${start}% ${baseline}`,
      `${x(0.22)} ${inset}`,
      `${x(0.73)} ${inset}`,
      `${x(1)} ${baseline}`,
    )
  }
  return top ? vertices : vertices.reverse()
}

/** A pure clip-path value for both the rim and the face, independent of DOM size and render order. */
export function surface_contour(options: StContourOptions = {}) {
  const intensity = Math.min(1, Math.max(0, finite_or(options.intensity, 0)))
  const count = intensity === 0 ? 0 : Math.min(6, Math.max(0, Math.round(finite_or(options.points, 0))))
  const random = seeded_random(finite_or(options.seed, 0))
  const corner = (bias: number) => {
    const scale = decimal(1 + intensity * (bias + random() * 0.8 - 0.4))
    // Equal physical legs keep the corner at 45° on compact and full-width keys alike.
    return `min(10px, calc(var(--cut) * ${scale}))`
  }
  const top_left = corner(0.6)
  const top_right = corner(-0.35)
  const bottom_right = corner(0.75)
  const bottom_left = corner(-0.25)
  const top_count = random() < 0.5 ? Math.ceil(count / 2) : Math.floor(count / 2)
  const vertices = [
    `${top_left} 0`,
    ...edge_notches(top_count, intensity, random, true),
    `calc(100% - ${top_right}) 0`,
    `100% ${top_right}`,
    `100% calc(100% - ${bottom_right})`,
    `calc(100% - ${bottom_right}) 100%`,
    ...edge_notches(count - top_count, intensity, random, false),
    `${bottom_left} 100%`,
    `0 calc(100% - ${bottom_left})`,
    `0 ${top_left}`,
  ]
  const coordinates = vertices.join(', ')
  return { profile: `polygon(${coordinates})`, coordinates, heel: bottom_right }
}
