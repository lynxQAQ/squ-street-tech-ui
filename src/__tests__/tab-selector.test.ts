import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { provideStreetTechConfig } from '../index'
import SidebarTabSelector from '../street-tech-sidebar/st-tab-selector.vue'
import { StTabSelector } from '../street-tech-tab-selector'

enableAutoUnmount(afterEach)
beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
})
afterEach(() => vi.restoreAllMocks())

const options = [
  { label: '概览', value: 'overview' },
  { label: '日志', value: 'log', disabled: true },
  { label: '消息', value: 'inbox', badge: 0 },
]

describe('street-Tech tab selector', () => {
  it('pages the inset viewport independently of selection and reveals external selections', async () => {
    const wrapper = mount(StTabSelector, {
      props: { modelValue: 'overview', label: '工作台', options, variant: 'paged-strip' },
    })
    const viewport = wrapper.get<HTMLElement>('.st-tabs__scroll')
    const list = wrapper.get<HTMLElement>('[role="tablist"]')
    const bounds = (left: number, right: number) => ({ left, right }) as DOMRect
    Object.defineProperty(viewport.element, 'clientWidth', { value: 100 })
    vi.spyOn(viewport.element, 'getBoundingClientRect').mockReturnValue(bounds(0, 100))
    vi.spyOn(list.element, 'getBoundingClientRect').mockImplementation(() =>
      bounds(-viewport.element.scrollLeft, 200 - viewport.element.scrollLeft))
    await viewport.trigger('scroll')
    const [previous, next] = wrapper.findAll<HTMLButtonElement>('.st-tabs__page')
    expect(previous!.element.disabled).toBe(true)
    await next!.trigger('click')
    await viewport.trigger('scroll')
    expect(viewport.element.scrollLeft).toBe(100)
    expect(next!.element.disabled).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await previous!.trigger('click')
    expect(viewport.element.scrollLeft).toBe(0)
    vi.spyOn(list.findAll('[role="tab"]')[2]!.element, 'getBoundingClientRect').mockReturnValue(bounds(120, 200))
    await wrapper.setProps({ modelValue: 'inbox' })
    expect(viewport.element.scrollLeft).toBe(100)
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
  })

  it('plays the selection cue for a new tab and stays quiet for active and disabled tabs', async () => {
    const play = vi.mocked(HTMLMediaElement.prototype.play)
    const modelValue = ref('overview')
    const host = mount(defineComponent({
      setup() {
        provideStreetTechConfig({ sounds: { tab: '/sounds/tab.wav' } })
        return () => h(StTabSelector, { modelValue: modelValue.value, label: '工作台', options })
      },
    }))
    const wrapper = host.getComponent(StTabSelector)
    const [overview, log, inbox] = wrapper.findAll<HTMLButtonElement>('[role="tab"]')

    overview!.element.click()
    log!.element.click()
    expect(play).not.toHaveBeenCalled()

    await inbox!.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')).toEqual([['inbox']])
    expect(play).toHaveBeenCalledTimes(1)
    expect(play.mock.contexts[0]).toHaveProperty('src', expect.stringMatching(/\/sounds\/tab\.wav$/))

    modelValue.value = 'inbox'
    await nextTick()
    inbox!.element.click()
    expect(play).toHaveBeenCalledTimes(1)
  })

  it('plays only the selection cue for sidebar tabs and their step buttons', async () => {
    const play = vi.mocked(HTMLMediaElement.prototype.play)
    const modelValue = ref('overview')
    const host = mount(defineComponent({
      setup() {
        provideStreetTechConfig({ sounds: { tab: '/sounds/tab.wav' } })
        return () => h(SidebarTabSelector, {
          modelValue: modelValue.value, label: '工作台', options,
          previousLabel: '上一个', nextLabel: '下一个',
        })
      },
    }))
    const wrapper = host.getComponent(SidebarTabSelector)
    wrapper.get<HTMLButtonElement>('button[aria-label="消息"]').element.click()
    modelValue.value = 'inbox'
    await nextTick()
    wrapper.get<HTMLButtonElement>('button[aria-label="上一个"]').element.click()

    expect(wrapper.emitted('update:modelValue')).toEqual([['inbox'], ['overview']])
    expect(play).toHaveBeenCalledTimes(2)
    for (const player of play.mock.contexts)
      expect(player).toHaveProperty('src', expect.stringMatching(/\/sounds\/tab\.wav$/))
  })

  it('links tabs and panels with single IDs for arbitrary string values', async () => {
    const values = ['Team A', 'Team%20A']
    const wrapper = mount(StTabSelector, {
      props: {
        modelValue: values[0]!,
        label: 'Teams',
        options: values.map(value => ({ value, label: value })),
      },
      slots: { panel: ({ option }) => h('p', option.label) },
    })
    await flushPromises()
    const [active, next] = wrapper.findAll('[role="tab"]')
    const panel = wrapper.get('[role="tabpanel"]:not([hidden])')
    expect(active!.attributes('aria-controls')?.split(/\s+/)).toEqual([panel.attributes('id')])
    expect(panel.attributes('aria-labelledby')?.split(/\s+/)).toEqual([active!.attributes('id')])
    expect(active!.attributes('id')).not.toBe(next!.attributes('id'))
    await next!.trigger('mousedown', { button: 0 })
    expect(wrapper.emitted('update:modelValue')).toEqual([['Team%20A']])
  })

  it('moves the same indicator to the selected tab and realigns it when options reorder', async () => {
    const wrapper = mount(StTabSelector, {
      props: { modelValue: 'overview', label: '工作台', options, variant: 'segment-pill' },
    })
    await flushPromises()
    const indicator = () => wrapper.get<HTMLElement>('.st-tabs__indicator').element
    const original = indicator()
    const inbox = wrapper.get<HTMLButtonElement>('[role="tab"]:last-of-type').element
    Object.defineProperties(inbox, {
      offsetLeft: { get: () => inbox.previousElementSibling ? 152 : 2 },
      offsetWidth: { value: 97 },
    })
    await wrapper.setProps({ modelValue: 'inbox' })
    expect(indicator()).toBe(original)
    expect(original.style.getPropertyValue('--reka-tabs-indicator-size')).toBe('97px')
    expect(original.style.getPropertyValue('--reka-tabs-indicator-position')).toBe('152px')
    await wrapper.setProps({ options: [...options].reverse() })
    expect(original.style.getPropertyValue('--reka-tabs-indicator-position')).toBe('2px')
    await wrapper.setProps({ options: [] })
    expect(wrapper.find('.st-tabs__indicator').exists()).toBe(false)
  })

  it('emits a selection, follows the parent value and links the active content', async () => {
    const wrapper = mount(StTabSelector, {
      props: {
        modelValue: 'overview',
        label: '工作台',
        options,
        listClass: 'custom-list',
        itemClass: ['custom-tab'],
        panelClass: { 'custom-panel': true },
      },
      slots: { panel: ({ option }) => h('p', option.label) },
    })
    const list = wrapper.get('[role="tablist"]')
    const [overview, log, inbox] = list.findAll<HTMLButtonElement>('[role="tab"]')
    expect(list.classes()).toContain('custom-list')
    expect(list.findAll('[role="tab"].custom-tab')).toHaveLength(options.length)
    expect(list.attributes('aria-label')).toBe('工作台')
    expect(log!.element.disabled).toBe(true)
    expect(inbox!.text()).toContain('0')
    await log!.trigger('mousedown', { button: 0 })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await inbox!.trigger('mousedown', { button: 0 })
    expect(wrapper.emitted('update:modelValue')).toEqual([['inbox']])
    expect(overview!.attributes('aria-selected')).toBe('true')
    await wrapper.setProps({ modelValue: 'inbox' })
    await flushPromises()
    const panel = wrapper.get('[role="tabpanel"]:not([hidden])')
    expect(inbox!.attributes('aria-selected')).toBe('true')
    expect(panel.attributes('id')).toBe(inbox!.attributes('aria-controls'))
    expect(panel.attributes('aria-labelledby')).toBe(inbox!.attributes('id'))
    expect(panel.text()).toBe('消息')
    expect(panel.classes()).toContain('custom-panel')
    await wrapper.setProps({ disabled: true })
    expect(list.findAll<HTMLButtonElement>('button').every(tab => tab.element.disabled)).toBe(true)
  })

  it.each([
    ['edge-frame', 'horizontal', 'ArrowRight'],
    ['side-nav', 'vertical', 'ArrowDown'],
  ] as const)('navigates %s with the correct axis and skips disabled tabs', async (
    variant,
    orientation,
    key,
  ) => {
    const wrapper = mount(StTabSelector, {
      attachTo: document.body,
      props: { modelValue: 'overview', label: '工作台', options, variant },
    })
    await flushPromises()
    const list = wrapper.get('[role="tablist"]')
    expect(list.attributes('aria-orientation')).toBe(orientation)
    const [first, , last] = list.findAll<HTMLButtonElement>('[role="tab"]')
    first!.element.focus()
    await first!.trigger('keydown', { key })
    await vi.waitFor(() => expect(document.activeElement).toBe(last!.element))
    expect(wrapper.emitted('update:modelValue')).toEqual([['inbox']])
    expect(last!.attributes('aria-controls')).toBeUndefined()
  })
})
