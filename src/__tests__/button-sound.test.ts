import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { provideStreetTechConfig } from '../index'
import { StButton, StButtonGroupItem, StMiniButton } from '../street-tech-button'

enableAutoUnmount(afterEach)
afterEach(() => vi.restoreAllMocks())

describe('street-tech button sound', () => {
  it('performs a regular click without audio by default', () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    const click = vi.fn()
    const wrapper = mount(StButton, { attrs: { onClick: click } })
    wrapper.get('button').element.click()
    expect(click).toHaveBeenCalledTimes(1)
    expect(play).not.toHaveBeenCalled()
  })

  it.each([
    { name: 'StButton', component: StButton },
    { name: 'StMiniButton', component: StMiniButton },
    { name: 'StButtonGroupItem', component: StButtonGroupItem },
  ])('$name plays the switch cue once and preserves the click handler', async ({ component }) => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    const on_click = vi.fn()
    const disabled = ref(false)
    const Parent = defineComponent({
      setup() {
        provideStreetTechConfig({ sounds: { button: '/sounds/click.wav' } })
        return () => h(component, { disabled: disabled.value, onClick: on_click })
      },
    })
    const wrapper = mount(Parent)
    const button = wrapper.get<HTMLButtonElement>('button')

    button.element.click()
    expect(play).toHaveBeenCalledTimes(1)
    expect(play.mock.contexts[0]).toHaveProperty('src', expect.stringMatching(/\/sounds\/click\.wav$/))
    expect(on_click).toHaveBeenCalledExactlyOnceWith(expect.any(MouseEvent))

    disabled.value = true
    await nextTick()
    button.element.click()
    expect(play).toHaveBeenCalledTimes(1)
    expect(on_click).toHaveBeenCalledTimes(1)
  })

  it('keeps loading and aria-disabled controls quiet', async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    const wrapper = mount(StButton, { props: { loading: true }, attrs: { 'aria-disabled': 'true' } })
    const button = wrapper.get<HTMLButtonElement>('button')

    button.element.click()
    expect(play).not.toHaveBeenCalled()

    await wrapper.setProps({ loading: false })
    button.element.click()
    expect(play).not.toHaveBeenCalled()
  })
})
