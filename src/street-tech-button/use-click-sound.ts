import { useSoundSource } from '../internal/config'
import { use_ui_sound_effect } from '../internal/use-ui-sound'

export function use_click_sound(enabled: () => boolean) {
  const source = useSoundSource('button')
  const { play } = use_ui_sound_effect(source, enabled)
  return (event: MouseEvent): void => {
    const target = event.currentTarget
    if (target instanceof Element && !target.matches(':disabled, [aria-disabled="true"]'))
      play()
  }
}
