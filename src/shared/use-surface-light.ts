import type { Ref } from 'vue'
import { createSharedComposable, usePreferredReducedMotion, useThrottleFn } from '@vueuse/core'
import { watchPostEffect } from 'vue'

const useMotionPreference = createSharedComposable(usePreferredReducedMotion)
const unavailable = ':disabled, [aria-disabled="true"], [aria-busy="true"]'

function percentage(position: number, start: number, length: number) {
  return `${Math.max(0, Math.min(100, (position - start) / length * 100)).toFixed(2)}%`
}

function bind_surface_light(node: HTMLElement, host: HTMLElement) {
  let client_x = 0
  let client_y = 0
  let frame: number | undefined
  let observer: MutationObserver | undefined

  function clear_light() {
    if (frame !== undefined)
      cancelAnimationFrame(frame)
    frame = undefined
    observer?.disconnect()
    observer = undefined
    node.removeAttribute('data-lit')
    node.style.removeProperty('--st-light-x')
    node.style.removeProperty('--st-light-y')
  }

  function draw_light() {
    frame = undefined
    const { left, top, width, height } = host.getBoundingClientRect()
    if (!width || !height || host.matches(unavailable)) {
      clear_light()
      return
    }

    node.style.setProperty('--st-light-x', percentage(client_x, left, width))
    node.style.setProperty('--st-light-y', percentage(client_y, top, height))
    node.toggleAttribute('data-lit', true)
    // A button can start loading under a stationary cursor. Observe only the lit host.
    if (!observer) {
      observer = new MutationObserver(() => {
        if (host.matches(unavailable))
          clear_light()
      })
      observer.observe(host, { attributes: true, attributeFilter: ['disabled', 'aria-disabled', 'aria-busy'] })
    }
  }

  function track_pointer(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || host.matches(unavailable))
      return

    client_x = event.clientX
    client_y = event.clientY
    frame ??= requestAnimationFrame(draw_light)
  }

  host.addEventListener('pointerenter', track_pointer)
  host.addEventListener('pointermove', track_pointer)
  host.addEventListener('pointerleave', clear_light)
  host.addEventListener('pointercancel', clear_light)
  return () => {
    host.removeEventListener('pointerenter', track_pointer)
    host.removeEventListener('pointermove', track_pointer)
    host.removeEventListener('pointerleave', clear_light)
    host.removeEventListener('pointercancel', clear_light)
    clear_light()
  }
}

export function useSurfaceLight(surface: Ref<HTMLElement | null>, enabled: () => boolean) {
  const motion = useMotionPreference()
  watchPostEffect((on_cleanup) => {
    const node = surface.value
    const host = node?.parentElement
    if (enabled() && motion.value !== 'reduce' && node && host?.matches('button, a[href]'))
      on_cleanup(bind_surface_light(node, host))
  })
}

export function useSurfaceSweep(sweep: Ref<HTMLElement | null>) {
  const motion = useMotionPreference()
  let animation: Animation | undefined
  // Leading edge only. A brief re-entry must never queue a flash for later.
  const play = useThrottleFn((node: HTMLElement) => {
    animation = node.animate(
      [{ transform: 'translateX(-100%)' }, { transform: 'translateX(100%)' }],
      { duration: 520, easing: 'ease-out' },
    )
  }, 1000, false, true)

  watchPostEffect((on_cleanup) => {
    const node = sweep.value
    const host = node?.closest<HTMLElement>('button, a[href]')
    if (!node || !host || motion.value === 'reduce')
      return
    const enter = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && !host.matches(unavailable))
        void play(node)
    }
    host.addEventListener('pointerenter', enter)
    on_cleanup(() => {
      host.removeEventListener('pointerenter', enter)
      animation?.cancel()
      animation = undefined
    })
  })
}
