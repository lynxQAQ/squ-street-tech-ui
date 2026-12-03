import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, ref } from 'vue'
import StButtonBar from '../street-tech-button/st-button-bar.vue'
import StMiniButton from '../street-tech-button/st-mini-button.vue'

describe('compact street-tech buttons', () => {
  it('keeps standalone keys named, tabbable and safe inside forms', async () => {
    const key = mount(StMiniButton, {
      props: { label: '播放' },
      slots: { default: '<i aria-hidden="true" class="iconfont" />' },
    })
    expect(key.element).toBeInstanceOf(HTMLButtonElement)
    const button = key.element as HTMLButtonElement
    expect(button.tabIndex).toBe(0)
    expect(button.type).toBe('button')
    expect(button.getAttribute('aria-label')).toBe('播放')
    button.click()
    await key.setProps({ disabled: true })
    button.click()
    expect(key.emitted('click')).toHaveLength(1)
  })

  it('moves focus between enabled commands without changing format until activation', async () => {
    const wrapper = mount(defineComponent({
      components: { StButtonBar, StMiniButton },
      setup: () => ({ bold: ref(false) }),
      template: `
        <StButtonBar label="文本格式">
          <StMiniButton label="撤销" />
          <StMiniButton label="重做" disabled />
          <span role="separator" />
          <StMiniButton label="加粗" :aria-pressed="bold" @click="bold = !bold">B</StMiniButton>
        </StButtonBar>`,
    }), { attachTo: document.body })
    try {
      await flushPromises()
      const bar = wrapper.get<HTMLElement>('[role="toolbar"][aria-label="文本格式"]')
      const first = bar.get<HTMLButtonElement>('button[aria-label="撤销"]')
      const last = bar.get<HTMLButtonElement>('button[aria-label="加粗"]')
      bar.element.focus()
      expect(document.activeElement).toBe(first.element)
      await first.trigger('keydown', { key: 'ArrowRight' })
      expect(document.activeElement).toBe(last.element)
      expect(last.attributes('aria-pressed')).toBe('false')
      await last.trigger('click')
      expect(last.attributes('aria-pressed')).toBe('true')
      await last.trigger('keydown', { key: 'ArrowRight' })
      expect(document.activeElement).toBe(first.element)
    }
    finally {
      wrapper.unmount()
    }
  })

  it('admits Tab focus when a previously unavailable command becomes available', async () => {
    const wrapper = mount(defineComponent({
      components: { StButtonBar, StMiniButton },
      props: { unavailable: Boolean },
      template: '<StButtonBar label="历史"><StMiniButton label="撤销" :disabled="unavailable" /></StButtonBar>',
    }), { attachTo: document.body, props: { unavailable: true } })
    try {
      const bar = wrapper.get<HTMLElement>('[role="toolbar"]')
      expect(bar.element.tabIndex).toBe(-1)
      await wrapper.setProps({ unavailable: false })
      await flushPromises()
      expect(bar.element.tabIndex).toBe(0)
      bar.element.focus()
      expect(document.activeElement).toBe(bar.get('button').element)
    }
    finally {
      wrapper.unmount()
    }
  })
})
