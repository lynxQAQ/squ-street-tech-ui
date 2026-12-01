import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import StHoldButton from '../street-tech-button/st-hold-button.vue'

enableAutoUnmount(afterEach)
beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

function mount_button(variant: 'ring' | 'knob' = 'ring') {
  return mount(StHoldButton, { props: { label: '长按解锁', variant, duration: 480 } })
}

function point(button: ReturnType<typeof mount_button>, type: string, options: PointerEventInit) {
  button.element.dispatchEvent(new PointerEvent(type, { isPrimary: true, ...options }))
  return nextTick()
}

describe('stHoldButton', () => {
  it.each(['ring', 'knob'] as const)('%s requires one uninterrupted hold per completion', async (variant) => {
    const button = mount_button(variant)
    expect(button.attributes('aria-label')).toBe('长按解锁')
    expect(button.attributes('type')).toBe('button')
    const pointer = { button: 0, pointerId: 4 }
    await button.trigger('click')
    await point(button, 'pointerdown', pointer)
    vi.advanceTimersByTime(350)
    await point(button, 'pointerup', pointer)
    expect(button.attributes('data-state')).toBe('idle')
    vi.advanceTimersByTime(130)
    expect(button.emitted('complete')).toBeUndefined()

    await point(button, 'pointerdown', pointer)
    await point(button, 'pointerup', { pointerId: 5 })
    expect(button.attributes('data-state')).toBe('holding')
    vi.advanceTimersByTime(480)
    await nextTick()
    expect(button.attributes('data-state')).toBe('complete')
    expect(button.emitted('complete')).toHaveLength(1)
    vi.advanceTimersByTime(1000)
    await point(button, 'pointerup', pointer)
    await button.trigger('click')
    expect(button.emitted('complete')).toHaveLength(1)

    await point(button, 'pointerdown', pointer)
    vi.advanceTimersByTime(480)
    expect(button.emitted('complete')).toHaveLength(2)
  })

  it.each(['Enter', ' '])('supports holding %j and ignores other keys and autorepeat', async (key) => {
    const button = mount_button()
    await button.trigger('keydown', { key })
    vi.advanceTimersByTime(300)
    await button.trigger('keyup', { key: 'Shift' })
    await button.trigger('keydown', { key, repeat: true })
    vi.advanceTimersByTime(180)
    await button.trigger('keyup', { key })
    expect(button.emitted('complete')).toHaveLength(1)
    vi.advanceTimersByTime(450)
    await nextTick()
    expect(button.attributes('data-state')).toBe('idle')
  })

  it.each(['pointerleave', 'pointercancel', 'lostpointercapture', 'blur'])('cancels on %s', async (event) => {
    const button = mount_button()
    await point(button, 'pointerdown', { button: 0, pointerId: 3 })
    await point(button, event, { pointerId: 3 })
    vi.advanceTimersByTime(500)
    expect(button.attributes('data-state')).toBe('idle')
    expect(button.emitted('complete')).toBeUndefined()
  })

  it('cancels captured drags outside the button and ignores secondary buttons', async () => {
    const button = mount_button()
    await point(button, 'pointerdown', { button: 2, pointerId: 1 })
    expect(button.attributes('data-state')).toBe('idle')
    await point(button, 'pointerdown', { button: 0, pointerId: 2 })
    await point(button, 'pointermove', { pointerId: 2, clientX: -12 })
    vi.advanceTimersByTime(500)
    expect(button.emitted('complete')).toBeUndefined()
  })

  it('cancels on Escape, window blur, disable and unmount', async () => {
    const button = mount_button()
    await button.trigger('keydown', { key: ' ' })
    await button.trigger('keydown', { key: 'Escape' })
    vi.advanceTimersByTime(500)
    await button.trigger('keydown', { key: 'Enter' })
    window.dispatchEvent(new Event('blur'))
    vi.advanceTimersByTime(500)
    await button.trigger('keydown', { key: 'Enter' })
    await button.setProps({ disabled: true })
    vi.advanceTimersByTime(500)
    expect(button.emitted('complete')).toBeUndefined()
    await button.setProps({ disabled: false })
    await button.trigger('keydown', { key: 'Enter' })
    button.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
