import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { useSurfaceLight } from '../shared/use-surface-light'

const TestControl = defineComponent({
  props: { enabled: { type: Boolean, default: true } },
  setup(props) {
    const surface = ref<HTMLElement | null>(null)
    useSurfaceLight(surface, () => props.enabled)
    return { surface }
  },
  template: '<button><span ref="surface" /></button>',
})

enableAutoUnmount(afterEach)

const frames = new Map<number, FrameRequestCallback>()
let frame_id = 0
let preference: EventTarget & { matches: boolean }

beforeEach(() => {
  preference = Object.assign(new EventTarget(), { matches: false })
  vi.stubGlobal('matchMedia', () => preference)
  frames.clear()
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set(++frame_id, callback)
    return frame_id
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id))
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function draw_frame() {
  const pending = [...frames.values()]
  frames.clear()
  pending.forEach(callback => callback(0))
}

function point_at(host: Element, x: number, y: number, pointer_type = 'mouse') {
  const event = new MouseEvent('pointermove', { clientX: x, clientY: y })
  host.dispatchEvent(Object.assign(event, { pointerType: pointer_type }))
}

function mount_control() {
  const wrapper = mount(TestControl)
  const host = wrapper.get('button').element
  const surface = wrapper.get('span').element
  vi.spyOn(host, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 20, 200, 40))
  return { wrapper, host, surface }
}

describe('surface light', () => {
  it('renders the latest mouse position relative to its button once per frame', async () => {
    const { host, surface } = mount_control()
    await nextTick()
    point_at(host, 20, 40, 'touch')
    expect(frames.size).toBe(0)
    point_at(host, 160, 30)
    point_at(host, 60, 50)
    expect(frames.size).toBe(1)
    draw_frame()
    expect(surface.hasAttribute('data-lit')).toBe(true)
    expect(surface.style.getPropertyValue('--st-light-x')).toBe('25.00%')
    expect(surface.style.getPropertyValue('--st-light-y')).toBe('75.00%')
    point_at(host, 70, 60)
    host.dispatchEvent(new Event('pointerleave'))
    expect(frames.size).toBe(0)
    expect(surface.hasAttribute('data-lit')).toBe(false)
  })

  it.each(['disabled', 'aria-disabled', 'aria-busy'])('clears when the stationary host becomes %s', async (attribute) => {
    const { host, surface } = mount_control()
    await nextTick()
    point_at(host, 20, 40)
    draw_frame()
    host.setAttribute(attribute, 'true')
    await nextTick()
    expect(surface.hasAttribute('data-lit')).toBe(false)
    point_at(host, 40, 40)
    expect(frames.size).toBe(0)
  })

  it('stops tracking when motion is reduced, the effect is switched off, or the control unmounts', async () => {
    const { wrapper, host, surface } = mount_control()
    await nextTick()
    point_at(host, 40, 40)
    draw_frame()
    preference.matches = true
    preference.dispatchEvent(Object.assign(new Event('change'), { matches: true }))
    await nextTick()
    expect(surface.hasAttribute('data-lit')).toBe(false)
    point_at(host, 40, 40)
    expect(frames.size).toBe(0)
    preference.matches = false
    preference.dispatchEvent(Object.assign(new Event('change'), { matches: false }))
    await nextTick()
    point_at(host, 40, 40)
    expect(frames.size).toBe(1)
    await wrapper.setProps({ enabled: false })
    expect(frames.size).toBe(0)
    point_at(host, 40, 40)
    expect(frames.size).toBe(0)
    await wrapper.setProps({ enabled: true })
    point_at(host, 40, 40)
    wrapper.unmount()
    expect(frames.size).toBe(0)
    point_at(host, 40, 40)
    expect(frames.size).toBe(0)
  })
})
