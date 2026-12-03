import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { StButton } from '../street-tech-button'

enableAutoUnmount(afterEach)

let preference: EventTarget & { matches: boolean }
beforeEach(() => {
  preference = Object.assign(new EventTarget(), { matches: false })
  vi.stubGlobal('matchMedia', () => preference)
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

function pointer(host: Element, event = 'pointerenter', pointer_type = 'mouse') {
  host.dispatchEvent(Object.assign(new Event(event), { pointerType: pointer_type }))
}

describe('button surface effects', () => {
  it.each(['pure', 'graffiti'] as const)('keeps %s free of plate and sweep effects', async (variant) => {
    const button = mount(StButton, { props: { variant: 'secondary' }, slots: { default: '主持人' } })
    await button.setProps({ variant })
    pointer(button.element)
    expect(button.find('.st-surface').exists()).toBe(false)
    expect(button.text()).toBe('主持人')
    await button.setProps({ iconOnly: true })
    expect(button.find('.st-surface').exists()).toBe(false)
    await button.setProps({ variant: 'secondary' })
    expect(button.get('.st-surface').attributes('data-finish')).toBe('disc')
  })

  it('switches between dots, combined print, stripes and an unprinted face', async () => {
    const button = mount(StButton)
    expect(button.find('[data-print]').exists()).toBe(false)
    expect(button.find('.st-surface__sweep').exists()).toBe(false)
    await button.setProps({ showDots: true })
    expect(button.get('[data-print]').attributes('data-print')).toBe('dots')
    await button.setProps({ showStripes: true })
    expect(button.get('[data-print]').attributes('data-print')).toBe('both')
    await button.setProps({ showDots: false })
    expect(button.get('[data-print]').attributes('data-print')).toBe('stripes')
    await button.setProps({ showStripes: false })
    expect(button.find('[data-print]').exists()).toBe(false)
  })

  it('sweeps once on entry, ignores quick re-entry without queuing, and throttles per button', async () => {
    vi.useFakeTimers()
    const first = mount(StButton, { props: { hoverLight: false, hoverSweep: true } })
    const second = mount(StButton, { props: { hoverLight: false, hoverSweep: true } })
    await nextTick()
    const animate = vi.fn(() => ({ cancel: vi.fn() }))
    const other_animate = vi.fn(() => ({ cancel: vi.fn() }))
    Object.assign(first.get('.st-surface__sweep').element, { animate })
    Object.assign(second.get('.st-surface__sweep').element, { animate: other_animate })

    pointer(first.element, 'pointerenter', 'touch')
    expect(animate).not.toHaveBeenCalled()
    pointer(first.element)
    pointer(first.element, 'pointermove')
    vi.advanceTimersByTime(600)
    pointer(first.element, 'pointerleave')
    pointer(first.element)
    pointer(second.element)
    vi.advanceTimersByTime(500)
    expect(animate).toHaveBeenCalledTimes(1)
    expect(other_animate).toHaveBeenCalledTimes(1)
    pointer(first.element)
    expect(animate).toHaveBeenCalledTimes(2)
  })

  it('cancels an active sweep when reduced motion is requested and respects each switch', async () => {
    const button = mount(StButton, { props: { hoverSweep: true } })
    await nextTick()
    const cancel = vi.fn()
    const animate = vi.fn(() => ({ cancel }))
    Object.assign(button.get('.st-surface__sweep').element, { animate })
    pointer(button.element)
    expect(animate).toHaveBeenCalledOnce()
    preference.matches = true
    preference.dispatchEvent(Object.assign(new Event('change'), { matches: true }))
    await nextTick()
    expect(cancel).toHaveBeenCalledOnce()
    vi.useFakeTimers()
    vi.advanceTimersByTime(1100)
    pointer(button.element)
    expect(animate).toHaveBeenCalledOnce()
    await button.setProps({ hoverSweep: false })
    expect(button.find('.st-surface__sweep').exists()).toBe(false)
    expect(button.find('.st-surface__light').exists()).toBe(true)
  })

  it('provides a sweep on text buttons and suppresses it while disabled or loading', async () => {
    const button = mount(StButton, { props: { variant: 'ghost', hoverSweep: true } })
    expect(button.find('.st-surface__sweep').exists()).toBe(true)
    await button.setProps({ variant: 'link', loading: true })
    expect(button.find('.st-surface__sweep').exists()).toBe(false)
    await button.setProps({ loading: false, disabled: true })
    expect(button.find('.st-surface__sweep').exists()).toBe(false)
    await button.setProps({ disabled: false })
    expect(button.find('.st-surface__sweep').exists()).toBe(true)
  })
})
