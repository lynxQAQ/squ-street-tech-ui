import type { InjectionKey, Ref } from 'vue'

export type StThemePreset = 'project' | 'acid'

// Keep portalled content in the nearest theme, including nested previews.
export const stPortalTargetKey: InjectionKey<Readonly<Ref<HTMLElement | null>>>
  = Symbol('street-tech-portal-target')
