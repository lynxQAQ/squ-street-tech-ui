import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, ref } from 'vue'
import { StOption } from '../street-tech-option'

describe('stOption', () => {
  it('keeps a single interactive root when switching between link and toggle modes', async () => {
    const linked = ref(false)
    const wrapper = mount(defineComponent({
      components: { StOption },
      setup: () => ({ linked }),
      template: `<StOption :as-child="linked">
        <a v-if="linked" href="#radio">Radio</a>
        <span v-else>Radio</span>
      </StOption>`,
    }))
    expect(wrapper.element.tagName).toBe('BUTTON')
    linked.value = true
    await wrapper.vm.$nextTick()
    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('#radio')
    linked.value = false
    await wrapper.vm.$nextTick()
    expect(wrapper.element.tagName).toBe('BUTTON')
    await wrapper.trigger('click')
    expect(wrapper.attributes('aria-pressed')).toBe('true')
  })

  it('toggles its bound selection and respects native button disabling', async () => {
    const selected = ref(false)
    const wrapper = mount(defineComponent({
      components: { StOption },
      setup: () => ({ selected }),
      template: '<StOption v-model:selected="selected">订阅频道</StOption>',
    }))
    const button = wrapper.get('button')
    expect(button.attributes('type')).toBe('button')
    await button.trigger('click')
    expect(selected.value).toBe(true)
    expect(button.attributes('aria-pressed')).toBe('true')
    selected.value = false
    await wrapper.vm.$nextTick()
    expect(button.attributes('aria-pressed')).toBe('false')

    const disabled = mount(StOption, { props: { disabled: true, selected: true } })
    disabled.get('button').element.click()
    expect(disabled.emitted('update:selected')).toBeUndefined()
    expect(disabled.attributes('aria-pressed')).toBe('true')
  })

  it('applies the variant to the original link and lets that link own activation', async () => {
    const follow = vi.fn()
    const wrapper = mount(defineComponent({
      components: { StOption },
      setup: () => ({ follow }),
      template: `<StOption as-child highlighted variant="graffiti-stamp" class="custom-option" style="padding: 8px">
        <a href="/radio" aria-current="page" @click.prevent="follow">街角电台</a>
      </StOption>`,
    }))
    const link = wrapper.get('a')
    expect(wrapper.element).toBe(link.element)
    expect(link.classes()).toContain('custom-option')
    expect((link.element as HTMLElement).style.padding).toBe('8px')
    expect(link.attributes()).toMatchObject({
      'href': '/radio',
      'aria-current': 'page',
      'data-item-variant': 'graffiti-stamp',
      'data-option-highlighted': 'true',
    })
    await link.trigger('click')
    expect(follow).toHaveBeenCalledOnce()
    expect(link.attributes('aria-pressed')).toBeUndefined()
    expect(wrapper.getComponent(StOption).emitted('update:selected')).toBeUndefined()
  })
})
