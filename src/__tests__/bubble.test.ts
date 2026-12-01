import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { StBubble } from '../street-tech-bubble'

describe('stBubble', () => {
  it('keeps the quoted message distinct from the speaker and their reply', async () => {
    const wrapper = mount(StBubble, {
      props: { variant: 'reply', replyTo: '在哪集合？', side: 'outgoing' },
      slots: { default: '东门。', avatar: '<img alt="露露">' },
    })
    expect(wrapper.get('blockquote').text()).toContain('在哪集合？')
    expect(wrapper.get('img').attributes('alt')).toBe('露露')
    expect(wrapper.text()).toContain('东门。')
    await wrapper.setProps({ variant: 'speech' })
    expect(wrapper.text()).not.toContain('在哪集合？')
    expect(wrapper.text()).toBe('东门。')
  })

  it('announces a status change as text even when the caller omits the content', async () => {
    const wrapper = mount(StBubble, { props: { variant: 'status', status: 'online' } })
    expect(wrapper.attributes('role')).toBe('status')
    expect(wrapper.text()).toBe('online')
    await wrapper.setProps({ status: 'offline' })
    expect(wrapper.text()).toBe('offline')
  })
})
