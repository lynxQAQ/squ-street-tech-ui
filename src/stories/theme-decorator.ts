import type { StThemePreset } from '../shared/theme'
import StreetTechCanvas from './street-tech-canvas.vue'

export function streetTechStoryWithPreset(preset: StThemePreset) {
  return () => ({
    components: { StreetTechCanvas },
    setup: () => ({ preset }),
    template: '<StreetTechCanvas :initial-preset="preset"><story /></StreetTechCanvas>',
  })
}

export const streetTechStory = streetTechStoryWithPreset('project')
