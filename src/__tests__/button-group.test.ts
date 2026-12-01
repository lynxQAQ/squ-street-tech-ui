import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { StButtonGroup, StButtonGroupItem } from '../street-tech-button'

describe('StButtonGroup', () => {
  it('gives width precedence over the weight and restores the weight when width is cleared', async () => {
    const item = mount(StButtonGroupItem, { props: { ratio: 3, width: 64 } })
    const style = (item.element as HTMLElement).style
    expect(style.flexBasis).toBe('64px')
    expect(style.flexGrow).toBe('0')
    await item.setProps({ width: '30%' })
    expect(style.flexBasis).toBe('30%')
    await item.setProps({ width: undefined })
    expect(style.flexGrow).toBe('3')
    expect(style.flexBasis).toBe('0px')
  })

  it('applies native attributes, styles, event handlers and textures to a single key', async () => {
    const click = vi.fn()
    const item = mount(StButtonGroupItem, {
      attrs: { 'aria-label': '标记牌桌', class: 'custom-key', style: { color: 'red' }, onClick: click },
      props: { texture: 'twill', contentClass: 'custom-label', type: 'submit' },
    })
    const button = item.get('button')
    expect(button.classes()).toContain('custom-key')
    expect(button.element.style.color).toBe('red')
    expect(button.attributes('aria-label')).toBe('标记牌桌')
    expect(button.attributes('type')).toBe('submit')
    expect(button.find('.custom-label').exists()).toBe(true)
    expect(button.find('[data-preset="twill"]').exists()).toBe(true)
    button.element.click()
    await item.setProps({ disabled: true })
    button.element.click()
    expect(click).toHaveBeenCalledTimes(1)
  })

  it('uses the default height and bounds custom geometry', async () => {
    const group = mount(StButtonGroup, { props: { label: '牌桌操作', angle: 0, gap: 0 } })
    const style = (group.element as HTMLElement).style
    expect(group.attributes('role')).toBe('group')
    expect(group.attributes('aria-label')).toBe('牌桌操作')
    expect(style.getPropertyValue('--st-group-angle')).toBe('0deg')
    expect(style.getPropertyValue('--st-group-gap')).toBe('0px')
    expect(style.getPropertyValue('--st-group-height')).toBe('50px')
    await group.setProps({ angle: 90, height: 20 })
    expect(style.getPropertyValue('--st-group-angle')).toBe('24deg')
    expect(style.getPropertyValue('--st-group-height')).toBe('44px')
    await group.setProps({ height: Number.NaN })
    expect(style.getPropertyValue('--st-group-height')).toBe('50px')
  })
})
