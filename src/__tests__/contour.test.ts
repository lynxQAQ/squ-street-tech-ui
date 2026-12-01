import { describe, expect, it } from 'vitest'
import { surface_contour } from '../shared/contour'

/** Count polygon vertices while skipping commas inside CSS math functions. */
function vertex_count(polygon: string): number {
  let depth = 0
  let count = 1
  for (const char of polygon) {
    if (char === '(')
      depth++
    if (char === ')')
      depth--
    if (char === ',' && depth === 1)
      count++
  }
  return count
}

describe('street-tech contours', () => {
  it('returns the same shape for a given seed across calls and material changes', () => {
    const options = { intensity: 0.6, points: 3, seed: 21 }
    const shape = surface_contour(options)
    expect(surface_contour(options)).toEqual(shape)
    expect(surface_contour({ ...options, seed: 22 })).not.toEqual(shape)
    expect(surface_contour({ ...options, intensity: 1 })).not.toEqual(shape)
  })

  it('defaults to straight rails and lets callers vary the corners independently of notches', () => {
    const regular = surface_contour()
    expect(regular).toEqual(surface_contour({ intensity: 0, points: 0, seed: 0 }))
    expect(surface_contour({ seed: 99, points: 6 })).toEqual(regular)
    const corners = surface_contour({ intensity: 1, seed: 44 })
    expect(vertex_count(corners.profile)).toBe(8)
    expect(corners).not.toEqual(regular)
  })

  it('adds real notches on demand and registers the print to both legs of the same bevel', () => {
    for (let points = 1; points <= 6; points++) {
      const { profile, heel } = surface_contour({ points, intensity: 1, seed: points })
      expect(vertex_count(profile)).toBe(8 + 4 * points)
      expect(profile).toContain(`100% calc(100% - ${heel}), calc(100% - ${heel}) 100%`)
    }
  })

  it('normalizes out-of-range and non-finite options', () => {
    expect(surface_contour({ points: 1.7, intensity: 1 })).toEqual(surface_contour({ points: 2, intensity: 1 }))
    expect(surface_contour({ intensity: -1 })).toEqual(surface_contour())
    expect(surface_contour({ points: 9, intensity: 4 })).toEqual(surface_contour({ points: 6, intensity: 1 }))
    expect(surface_contour({ seed: Infinity, intensity: Number.NaN, points: -Infinity })).toEqual(surface_contour())
  })
})
