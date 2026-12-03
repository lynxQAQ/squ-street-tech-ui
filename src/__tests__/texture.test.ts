import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { StButton, StHoldButton, StMiniButton } from '../street-tech-button'
import StTextureLayer from '../st-texture-layer.vue'

describe('button and region textures', () => {
  it.each([StButton, StMiniButton, StHoldButton])('opts each button into the shared layer', async component => {
    const button = mount(component, { props: { label: '试听' } })
    expect(button.find('.st-texture-layer').exists()).toBe(false)
    await button.setProps({ texture: 'weave' })
    expect(button.get('.st-texture-layer').attributes()).toMatchObject({ 'data-preset': 'weave', 'aria-hidden': 'true' })
    await button.setProps({ texture: undefined })
    expect(button.find('.st-texture-layer').exists()).toBe(false)
  })

  it('keeps tile density independent of coverage and honors zero values', async () => {
    const layer = mount(StTextureLayer, { props: { texture: { preset: 'twill', width: 0, height: '75%', intensity: 0 } } })
    const style = (layer.element as HTMLElement).style
    expect(style.getPropertyValue('--st-texture-width')).toBe('0px')
    expect(style.getPropertyValue('--st-texture-height')).toBe('75%')
    expect(style.getPropertyValue('--st-texture-intensity')).toBe('0')
    expect(style.getPropertyValue('--st-texture-size')).toBe('6px 6px')
    await layer.setProps({ texture: { image: 'linear-gradient(red, blue)', size: 9 } })
    expect(layer.attributes('data-preset')).toBeUndefined()
    expect(style.getPropertyValue('--st-texture-image')).toBe('linear-gradient(red, blue)')
    expect(style.getPropertyValue('--st-texture-size')).toBe('9px')
    expect(style.getPropertyValue('--st-texture-width')).toBe('')
  })

  it('releases local image URLs on replacement and unmount, reusing them while tuning', async () => {
    const createObjectURL = vi.fn().mockReturnValueOnce('blob:first').mockReturnValueOnce('blob:second')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', class extends URL {
      static override createObjectURL = createObjectURL
      static override revokeObjectURL = revokeObjectURL
    })
    try {
      const file = new File(['demo'], 'sample.png', { type: 'image/png' })
      const button = mount(StButton, { props: { variant: 'ghost', texture: file } })
      expect(button.get('.st-texture-layer').attributes('style')).toContain('blob:first')
      await button.setProps({ texture: { src: file, intensity: .24 } })
      expect(createObjectURL).toHaveBeenCalledTimes(1)
      await button.setProps({ texture: '/ink (1).png' })
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:first')
      expect(button.get('.st-texture-layer').attributes('style')).toContain('url("/ink (1).png")')
      await button.setProps({ texture: file })
      button.unmount()
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:second')
    }
    finally {
      vi.unstubAllGlobals()
    }
  })
})
