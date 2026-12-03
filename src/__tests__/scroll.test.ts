import type { VueWrapper } from '@vue/test-utils'
import { mount } from '@vue/test-utils'
import { ScrollAreaScrollbar } from 'reka-ui'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { StScroll } from '../street-tech-scroll'

class ScrollResizeObserver {
  static observers: ScrollResizeObserver[] = []
  targets = new Set<Element>()
  constructor(readonly notify: () => void) {
    ScrollResizeObserver.observers.push(this)
  }

  observe(element: Element) { this.targets.add(element) }
  disconnect() { this.targets.clear() }
}

let wrapper: VueWrapper | undefined

beforeEach(() => {
  ScrollResizeObserver.observers = []
  vi.stubGlobal('ResizeObserver', ScrollResizeObserver)
})
afterEach(() => {
  wrapper?.unmount()
  vi.unstubAllGlobals()
})

async function render_scroll() {
  wrapper = mount(StScroll, {
    attachTo: document.body,
    props: { label: '频道列表' },
    slots: { default: '<button>最后一个频道</button>' },
  })
  await nextTick()
  const viewport = wrapper.get<HTMLElement>('[data-reka-scroll-area-viewport]')
  const content = viewport.get('.st-scroll__content')
  const height = { content: 100, viewport: 100 }
  Object.defineProperties(viewport.element, {
    clientHeight: { configurable: true, get: () => height.viewport },
    scrollHeight: { configurable: true, get: () => height.content },
  })
  function notify_resize(target: Element) {
    for (const observer of ScrollResizeObserver.observers) {
      if (observer.targets.has(target))
        observer.notify()
    }
    return nextTick()
  }
  return { root: wrapper, viewport, content, height, notify_resize }
}

describe('street-tech scroll', () => {
  it('applies layout classes independently to the viewport and its content', async () => {
    const { root, viewport, content } = await render_scroll()
    await root.setProps({ viewportClass: 'max-h-40', contentClass: { grid: true } })
    expect(viewport.classes()).toContain('max-h-40')
    expect(content.classes()).toContain('grid')
    expect(root.classes()).not.toContain('max-h-40')
  })

  it('fades unread content on the viewport and reveals the last row at the bottom', async () => {
    const { root, viewport, content, height, notify_resize } = await render_scroll()
    expect(viewport.attributes('data-st-scroll-fade')).toBeUndefined()
    height.content = 350
    await notify_resize(content.element)
    expect(viewport.attributes('data-st-scroll-fade')).toBe('true')
    expect(root.attributes('data-st-scroll-fade')).toBeUndefined()

    viewport.element.scrollTop = 249.5
    await viewport.trigger('scroll')
    expect(viewport.attributes('data-st-scroll-fade')).toBeUndefined()
    expect(root.emitted('scroll')).toHaveLength(1)
    viewport.element.scrollTop = 100
    await viewport.trigger('scroll')
    expect(viewport.attributes('data-st-scroll-fade')).toBe('true')

    height.viewport = 400
    await notify_resize(viewport.element)
    expect(viewport.attributes('data-st-scroll-fade')).toBeUndefined()
  })

  it('keeps the real scroll surface focusable and preserves the offset when changing styles', async () => {
    const { root, viewport, content, height, notify_resize } = await render_scroll()
    height.content = 450
    viewport.element.scrollTop = 40
    await notify_resize(content.element)
    viewport.element.focus()
    expect(document.activeElement).toBe(viewport.element)
    expect(viewport.attributes('aria-label')).toBe('频道列表')
    await root.setProps({ variant: 'segment-track', fade: false })
    expect(viewport.attributes('data-st-scroll-fade')).toBeUndefined()
    expect(viewport.element.scrollTop).toBe(40)
    expect(document.activeElement).toBe(viewport.element)
    await root.setProps({ fade: true, fadeSize: 12 })
    expect(viewport.attributes('data-st-scroll-fade')).toBe('true')
    expect(viewport.element.style.getPropertyValue('--st-scroll-fade-size')).toBe('12px')
  })

  it('enables the selected scroll axes and omits the bottom fade in horizontal mode', async () => {
    const { root, viewport, height } = await render_scroll()
    height.content = 250
    await viewport.trigger('scroll')
    expect(viewport.element.style.overflowY).toBe('scroll')
    expect(viewport.element.style.overflowX).toBe('hidden')
    await root.setProps({ orientation: 'horizontal' })
    expect(viewport.element.style.overflowY).toBe('hidden')
    expect(viewport.element.style.overflowX).toBe('scroll')
    expect(viewport.attributes('data-st-scroll-fade')).toBeUndefined()
    await root.setProps({ orientation: 'both' })
    expect(viewport.element.style.overflowY).toBe('scroll')
    expect(viewport.element.style.overflowX).toBe('scroll')
    expect(viewport.attributes('data-st-scroll-fade')).toBe('true')
  })

  it('keeps the viewport scrollable without rails and adds the spacer even to short content', async () => {
    const { root, viewport, content } = await render_scroll()
    await root.setProps({ endSpacer: true })
    expect(root.findComponent(ScrollAreaScrollbar).exists()).toBe(true)
    expect(content.find('[aria-hidden="true"]').exists()).toBe(false)

    await root.setProps({ hideScrollbar: true, endSpacer: 'always' })
    expect(root.findComponent(ScrollAreaScrollbar).exists()).toBe(false)
    expect(viewport.element.style.overflowY).toBe('scroll')
    expect(content.element.lastElementChild?.classList.contains('h-[300px]')).toBe(true)
    expect(content.element.lastElementChild?.classList.contains('flex-shrink-0')).toBe(true)
    expect(content.element.lastElementChild?.getAttribute('aria-hidden')).toBe('true')
  })
})
