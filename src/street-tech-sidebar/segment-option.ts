import type { StContourOptions } from '../shared/contour'

export interface StSegmentOption {
  value: string
  label: string
  disabled?: boolean
  contour?: StContourOptions
}

export interface StTabOption extends StSegmentOption {
  href?: string
}
