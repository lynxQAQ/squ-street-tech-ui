import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { StButton } from '../street-tech-button'

describe('stButton', () => {
  it('updates the icon weight and restores normal weight when the override is cleared', async () => {
    const button = mount(StButton, { slots: { leading: '★', default: '收藏', trailing: '→' } })
    const content = button.get<HTMLElement>('.st-button__content')
    const icon_weight = () => content.element.style.getPropertyValue('--st-button-icon-weight')
    expect(icon_weight()).toBe('400')
    await button.setProps({ iconWeight: 600 })
    expect(icon_weight()).toBe('600')
    await button.setProps({ iconWeight: undefined })
    expect(icon_weight()).toBe('400')
    expect(button.text()).toBe('★收藏→')
  })

  it('uses steel for the default primary button and paint for secondary', async () => {
    const button = mount(StButton)
    expect(button.get('[data-finish]').attributes('data-finish')).toBe('steel')
    await button.setProps({ variant: 'secondary' })
    expect(button.get('[data-finish]').attributes('data-finish')).toBe('paint')
  })

  it('renders a circular progress button with equal steps and clamps the fill', async () => {
    const button = mount(StButton, { props: { variant: 'progress', max: 6, progress: 2 } })
    const ring = button.get<HTMLElement>('.st-button__progress-ring')
    const angle = () => ring.element.style.getPropertyValue('--st-button-progress-angle')

    expect(button.attributes('data-icon')).toBe('true')
    expect(button.get('[data-finish]').attributes('data-finish')).toBe('disc')
    expect(ring.attributes('aria-hidden')).toBe('true')
    expect(ring.element.style.getPropertyValue('--st-button-progress-step')).toBe('60deg')
    expect(angle()).toBe('120deg')
    await button.trigger('click')
    expect(button.emitted('click')).toHaveLength(1)

    await button.setProps({ progress: 10 })
    expect(angle()).toBe('360deg')
    await button.setProps({ progress: -1 })
    expect(angle()).toBe('0deg')
    await button.setProps({ max: 0, progress: 1 })
    expect(angle()).toBe('360deg')
    expect(ring.element.style.getPropertyValue('--st-button-progress-gap')).toBe('0deg')

    await button.setProps({ variant: 'primary' })
    expect(button.find('.st-button__progress-ring').exists()).toBe(false)
  })

  it('renders outstanding captions, decorative marks and a replaceable trailing arrow', async () => {
    const slots = { default: '加入游戏', caption: 'MISSION_02', mark: '02' }
    const button = mount(StButton, { props: { variant: 'outstanding' }, slots })
    expect(button.text()).toContain('MISSION_02')
    expect(button.get('[aria-hidden="true"].st-button__mark').text()).toBe('02')
    expect(button.get('.st-button__default-arrow').attributes('aria-hidden')).toBe('true')
    await button.trigger('click')
    await button.setProps({ loading: true })
    ;(button.element as HTMLButtonElement).click()
    expect(button.attributes('aria-busy')).toBe('true')
    expect(button.emitted('click')).toHaveLength(1)

    const custom = mount(StButton, {
      props: { variant: 'outstanding' },
      slots: { default: '下一步', trailing: '→' },
    })
    expect(custom.text()).toBe('下一步→')
    expect(custom.find('.st-button__default-arrow').exists()).toBe(false)
  })

  it('renders the launch surface and blocks repeat activation while loading', async () => {
    const button = mount(StButton, { props: { variant: 'launch' }, slots: { default: '发起游戏' } })

    expect(button.text()).toBe('发起游戏')
    expect(button.get('[data-finish="launch"]').attributes('aria-hidden')).toBe('true')
    expect(button.get('.st-button__default-arrow').attributes('aria-hidden')).toBe('true')
    await button.trigger('click')

    await button.setProps({ loading: true })
    ;(button.element as HTMLButtonElement).click()
    expect(button.attributes('aria-busy')).toBe('true')
    expect(button.emitted('click')).toHaveLength(1)
  })

  it.each(['icon-top', 'icon-left'] as const)('keeps %s icon, label and toggle state on one button', async (variant) => {
    const button = mount(StButton, {
      props: { variant },
      attrs: { 'aria-pressed': false },
      slots: { leading: '<i aria-hidden="true">★</i>', default: '收藏' },
    })
    expect(button.element.tagName).toBe('BUTTON')
    expect(button.get('.st-button__key-icon i').attributes('aria-hidden')).toBe('true')
    expect(button.text()).toContain('收藏')
    expect(button.attributes('aria-pressed')).toBe('false')
    await button.trigger('click')
    expect(button.emitted('click')).toHaveLength(1)
    await button.setProps({ loading: true })
    ;(button.element as HTMLButtonElement).click()
    expect(button.emitted('click')).toHaveLength(1)
  })

  it('forwards native button semantics and activates once per click', async () => {
    const button = mount(StButton, {
      props: { contentClass: 'gap-1' },
      attrs: { 'class': 'w-24', 'aria-label': '添加' },
      slots: { default: '添加' },
    })
    expect(button.classes()).toContain('w-24')
    expect(button.get('.gap-1').text()).toBe('添加')
    expect(button.attributes('type')).toBe('button')
    expect(button.attributes('aria-label')).toBe('添加')
    await button.trigger('click')
    expect(button.emitted('click')).toHaveLength(1)
    await button.setProps({ type: 'submit', disabled: true })
    expect(button.attributes('type')).toBe('submit')
    expect(button.element).toHaveProperty('disabled', true)
  })

  it('keeps its label and blocks reactivation while loading', async () => {
    const button = mount(StButton, { props: { loading: true }, slots: { default: '进入舞台' } })
    expect(button.attributes('aria-busy')).toBe('true')
    expect(button.text()).toBe('进入舞台')
    ;(button.element as HTMLButtonElement).click()
    expect(button.emitted('click')).toBeUndefined()
    await button.setProps({ loading: false })
    await button.trigger('click')
    expect(button.emitted('click')).toHaveLength(1)
  })
})
