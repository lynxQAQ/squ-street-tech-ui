import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { StScroll, StSectionHeading } from '../index'

describe('street-tech layout', () => {
  it('supports a custom heading level, action slot, and classes', () => {
    const wrapper = mount(StSectionHeading, {
      props: { as: 'h5', titleClass: 'text-lg', actionsClass: 'gap-4' },
      slots: { default: 'Settings', actions: '<button>Edit</button>' },
    })
    expect(wrapper.get('h5.text-lg').text()).toBe('Settings')
    expect(wrapper.get('.gap-4 button').text()).toBe('Edit')
  })

  it('exposes the scroll area and its viewport class through the public entry', () => {
    const wrapper = mount(StScroll, {
      props: { label: 'History', viewportClass: 'overscroll-none' },
    })
    expect(wrapper.get('[aria-label="History"]').classes()).toContain('overscroll-none')
  })
})
