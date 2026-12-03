import type { InjectionKey, MaybeRefOrGetter, Ref, WritableComputedRef } from 'vue'
import { computed, inject, provide, toValue } from 'vue'

export type StreetTechPortalTarget = string | HTMLElement
type SoundCue = 'button' | 'tab'

export interface StreetTechConfig {
  portalTarget?: MaybeRefOrGetter<StreetTechPortalTarget | null | undefined>
  portalSuspended?: MaybeRefOrGetter<boolean>
  sounds?: Partial<Record<SoundCue, string>>
}

const configKey: InjectionKey<StreetTechConfig> = Symbol('street-tech-config')

/** Provides settings for descendant Street-Tech components. A nested provider can override them. */
export function provideStreetTechConfig(config: StreetTechConfig): void {
  provide(configKey, { ...inject(configKey, {}), ...config })
}

export function usePortalTarget() {
  const config = inject(configKey, {})
  return computed(() => toValue(config.portalTarget) ?? 'body')
}

export function usePortalSuspended() {
  const config = inject(configKey, {})
  return computed(() => Boolean(toValue(config.portalSuspended)))
}

export function useVisibleOpenState(open: Ref<boolean | undefined>): WritableComputedRef<boolean> {
  const suspended = usePortalSuspended()
  return computed({
    get: () => !suspended.value && Boolean(open.value),
    set(value) {
      if (!suspended.value || value)
        open.value = value
    },
  })
}

export function useSoundSource(cue: SoundCue): string {
  return inject(configKey, {}).sounds?.[cue]?.trim() ?? ''
}
