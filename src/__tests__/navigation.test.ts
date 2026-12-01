import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, ref } from 'vue'
import {
  StListRow,
  StNavGroup,
  StNavItem,
  StSegmentedControl,
  StSidebarContent,
} from '../street-tech-sidebar'

describe('street-Tech navigation', () => {
  it('keeps the navigation buttons outside the space list scroll viewport', async () => {
    const wrapper = mount(defineComponent({
      components: { StSidebarContent, StNavItem },
      setup: () => ({ current: ref('home') }),
      template: `
        <StSidebarContent navigation-label="Destinations" list-label="My spaces" scroll-label="Spaces">
          <template #navigation>
            <StNavItem href="/home" :active="current === 'home'">Home</StNavItem>
            <StNavItem @click="current = 'inbox'" :active="current === 'inbox'">Inbox</StNavItem>
          </template>
          <StNavItem compact>Studio</StNavItem>
        </StSidebarContent>`,
    }))
    try {
      const nav = wrapper.get('nav[aria-label="Destinations"]')
      const viewport = wrapper.get('[role="region"][aria-label="Spaces"]')
      expect(viewport.element.contains(nav.element)).toBe(false)
      const spaces = wrapper.get('nav[aria-label="My spaces"]')
      expect(spaces.element.contains(viewport.element)).toBe(true)
      expect(spaces.text()).toContain('My spaces')
      expect(viewport.text()).toBe('Studio')
      expect(nav.get('a[href="/home"]').attributes('aria-current')).toBe('page')
      expect(nav.get('a [data-finish]').attributes('data-finish')).toBe('outline')
      expect(nav.get('button [data-finish]').attributes('data-finish')).toBe('steel')
      expect(viewport.get('button').attributes('data-item-variant')).toBe('diagonal-block')
      await viewport.trigger('scroll')
      expect(wrapper.getComponent(StSidebarContent).emitted('scroll')).toHaveLength(1)
      await nav.get('button').trigger('click')
      expect(nav.get('button').attributes('aria-current')).toBe('true')
      expect(nav.get('a').attributes('aria-current')).toBeUndefined()
      expect(nav.get('button [data-finish]').attributes('data-finish')).toBe('outline')
      expect(nav.get('a [data-finish]').attributes('data-finish')).toBe('steel')
    }
    finally {
      wrapper.unmount()
    }
  })

  it('forwards attributes to real links and identifies the current destination', async () => {
    const wrapper = mount(defineComponent({
      components: { StNavGroup, StNavItem },
      setup() {
        return { space: ref('Home') }
      },
      template: `
        <StNavGroup label="Navigation">
          <StNavItem href="/home" target="_blank" :active="space === 'Home'">Home</StNavItem>
          <StNavItem compact :active="space === 'Inbox'" @click="space = 'Inbox'">Inbox</StNavItem>
        </StNavGroup>`,
    }))
    expect(wrapper.get('nav').attributes('aria-label')).toBe('Navigation')
    const link = wrapper.get('li > a')
    expect(link.attributes()).toMatchObject({ 'href': '/home', 'target': '_blank', 'aria-current': 'page' })
    const button = wrapper.get('li > button')
    expect(button.attributes('type')).toBe('button')
    await button.trigger('click')
    expect(button.attributes('aria-current')).toBe('true')
    expect(link.attributes('aria-current')).toBeUndefined()
  })

  it('inherits a group variant and sends layout and link classes to their respective elements', async () => {
    const wrapper = mount(defineComponent({
      components: { StNavGroup, StNavItem },
      setup: () => ({ variant: ref('accent-bar') }),
      template: `
        <StNavGroup :item-variant="variant" :list-class="['gap-3', 'nav-list']">
          <StNavItem href="/home" class="px-6" wrapper-class="nav-row">Home</StNavItem>
          <StNavItem variant="text-emphasis" @click="variant = 'tag-pill'">Inbox</StNavItem>
        </StNavGroup>`,
    }))
    expect(wrapper.get('ul').classes()).toContain('nav-list')
    expect(wrapper.get('ul').classes()).not.toContain('gap-[4px]')
    const link = wrapper.get('li.nav-row > a')
    expect(link.classes()).toContain('px-6')
    expect(link.classes()).not.toContain('px-[12px]')
    expect(link.attributes('data-item-variant')).toBe('accent-bar')
    const button = wrapper.get('button')
    await button.trigger('click')
    expect(link.attributes('data-item-variant')).toBe('tag-pill')
    expect(button.attributes('data-item-variant')).toBe('text-emphasis')
  })

  it('switches mode with arrow keys and skips disabled choices', async () => {
    const wrapper = mount(defineComponent({
      components: { StSegmentedControl },
      setup() {
        return {
          mode: ref('play'),
          options: [
            { value: 'play', label: 'Play' },
            { value: 'locked', label: 'Locked', disabled: true },
            { value: 'make', label: 'Make' },
          ],
        }
      },
      template: '<StSegmentedControl v-model="mode" :options="options" aria-label="Mode" item-class="mode-choice" />',
    }), { attachTo: document.body })
    try {
      await flushPromises()
      const first = wrapper.get<HTMLButtonElement>('[role="radio"][value="play"]')
      const locked = wrapper.get<HTMLButtonElement>('[role="radio"][value="locked"]')
      const last = wrapper.get<HTMLButtonElement>('[role="radio"][value="make"]')
      expect(wrapper.get('[role="radiogroup"]').attributes('aria-label')).toBe('Mode')
      expect(wrapper.findAll('[role="radio"].mode-choice')).toHaveLength(3)
      expect(first.attributes('aria-checked')).toBe('true')
      expect(locked.element.disabled).toBe(true)
      first.element.focus()
      await first.trigger('keydown', { key: 'ArrowRight' })
      await vi.waitFor(() => {
        expect(document.activeElement).toBe(last.element)
        expect(last.attributes('aria-checked')).toBe('true')
      })
      expect(first.attributes('aria-checked')).toBe('false')
    }
    finally {
      wrapper.unmount()
    }
  })

  it('allows a static summary or a keyboard-accessible interactive list row', async () => {
    const wrapper = mount(StListRow, {
      props: {
        title: 'Thread',
        description: 'Updated today',
        titleClass: 'text-wrap',
        descriptionClass: 'text-sm',
      },
      attrs: { class: 'inbox-entry', style: { padding: '5px' } },
    })
    expect(wrapper.get('.text-wrap').text()).toBe('Thread')
    expect(wrapper.get('.text-sm').text()).toBe('Updated today')
    expect(wrapper.find('button').exists()).toBe(false)
    await wrapper.setProps({ interactive: true, active: true })
    expect(wrapper.get('button').attributes()).toMatchObject({ 'type': 'button', 'aria-current': 'true' })
    expect(wrapper.get<HTMLButtonElement>('button.inbox-entry').element.style.padding).toBe('5px')
    expect(wrapper.attributes('data-item-variant')).toBe('diagonal-block')
    await wrapper.setProps({ variant: 'dot-texture', showDots: false, showStripes: true })
    expect(wrapper.attributes()).toMatchObject({ 'aria-current': 'true', 'data-print': 'stripes', 'data-item-variant': 'dot-texture' })
  })
})
