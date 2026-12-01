import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import FallbackImage from '../internal/FallbackImage.vue'
import { StImgBox } from '../street-tech-img-box'

describe('stImgBox', () => {
  it('updates the gallery mosaic and overflow count when the album changes', async () => {
    const items = Array.from({ length: 7 }, (_, n) => ({
      src: `/frame-${n}.jpg`,
      alt: `Frame ${n}`,
    }))
    const wrapper = mount(StImgBox, { props: { variant: 'gallery', items } })
    expect(wrapper.findAll('[role="img"]').map(img => img.attributes('aria-label')))
      .toEqual(['Frame 0', 'Frame 1', 'Frame 2', 'Frame 3'])
    expect(wrapper.text()).toBe('+3')
    await wrapper.setProps({ items: items.slice(2, 4) })
    expect(wrapper.findAll('[role="img"]').map(img => img.attributes('aria-label')))
      .toEqual(['Frame 2', 'Frame 3'])
    expect(wrapper.text()).toBe('')
  })

  it('retains the image description when a source and its fallback images are supplied', async () => {
    const wrapper = mount(StImgBox, { props: { alt: 'Vyn', caption: 'Field notes' } })
    expect(wrapper.get('[role="img"]').attributes('aria-label')).toBe('Vyn')
    const fallback = ['/other.jpg', '/last.jpg']
    await wrapper.setProps({ src: '/image.jpg', fallbackSrc: fallback })
    expect(wrapper.getComponent(FallbackImage).props('fallbackSrc')).toEqual(fallback)
    expect(wrapper.get('[role="img"]').attributes('aria-label')).toBe('Vyn')
    expect(wrapper.get('figcaption').text()).toBe('Field notes')
  })

  it('uses the first available fallback until a primary source arrives', async () => {
    const wrapper = mount(StImgBox, {
      props: { alt: '头像', fallbackSrc: [' ', ' /placeholder.jpg ', '/backup.jpg'] },
    })
    const image = () => wrapper.get('[role="img"][aria-label="头像"]')
    expect(image().attributes('src')).toBe('/placeholder.jpg')
    await wrapper.setProps({ src: '/avatar.jpg' })
    expect(image().attributes('src')).toBe('/avatar.jpg')
    await wrapper.setProps({ src: ' ', fallbackSrc: ' /backup.jpg ' })
    expect(image().attributes('src')).toBe('/backup.jpg')
  })

  it('preserves gallery positions and accessible descriptions when an image URL is blank', () => {
    const wrapper = mount(StImgBox, {
      props: {
        variant: 'gallery',
        items: [
          { src: ' ', alt: '场景一', fallbackSrc: '/fallback.jpg' },
          { src: '', alt: '场景二' },
          { src: '/scene.jpg', alt: '场景三' },
        ],
      },
    })
    const images = wrapper.findAll('[role="img"]')
    expect(images.map(image => image.attributes('aria-label'))).toEqual(['场景一', '场景二', '场景三'])
    expect(images.map(image => image.attributes('src'))).toEqual(['/fallback.jpg', undefined, '/scene.jpg'])
  })

  it('exposes the named preview action only when requested', async () => {
    const wrapper = mount(StImgBox, { props: { variant: 'preview', src: '/scene.jpg', alt: 'City' } })
    expect(wrapper.find('button').exists()).toBe(false)
    await wrapper.setProps({ previewLabel: 'Open scene' })
    await wrapper.get('button[aria-label="Open scene"]').trigger('click')
    expect(wrapper.emitted('preview')).toHaveLength(1)
  })
})
