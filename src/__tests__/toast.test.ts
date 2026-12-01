import type { VueWrapper } from '@vue/test-utils'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, ref } from 'vue'
import { StToast, StToastRegion } from '../street-tech-toast'

let wrapper: VueWrapper
afterEach(() => {
  wrapper?.unmount()
  document.body.replaceChildren()
  vi.useRealTimers()
})

async function fixture(duration = Infinity) {
  const open = ref(true)
  const progress = ref<number>(0)
  const action = vi.fn()
  wrapper = mount(defineComponent({
    components: { StToast, StToastRegion },
    setup: () => ({ open, progress, action, duration }),
    template: `<StToastRegion position="inline" :duration="duration">
      <StToast v-model:open="open" variant="upload" title="上传素材" :progress="progress"
        action-label="查看" @action="action">地图资源</StToast>
      <StToast title="已保存" compact :duration="Infinity" />
    </StToastRegion>`,
  }), { attachTo: document.body })
  await flushPromises()
  return { open, progress, action }
}

describe('street-tech toast', () => {
  it('announces named progress and clamps reactive updates', async () => {
    const { progress } = await fixture()
    const meter = wrapper.get('[role="progressbar"]')
    expect(meter.attributes('aria-label')).toBe('上传素材')
    expect(meter.attributes('aria-valuenow')).toBe('0')
    progress.value = 115
    await flushPromises()
    expect(meter.attributes('aria-valuenow')).toBe('100')
    expect(wrapper.get('ol').text()).toContain('100%')
    progress.value = Number.NaN
    await flushPromises()
    expect(wrapper.find('[role="progressbar"]').exists()).toBe(false)
  })

  it('removes only the activated toast and supports reopening and dismissal', async () => {
    const { open, action } = await fixture()
    const list = wrapper.get('ol')
    const action_button = list.get('li button')
    expect(action_button.text()).toBe('查看')
    await action_button.trigger('click')
    await flushPromises()
    expect(action).toHaveBeenCalledTimes(1)
    expect(open.value).toBe(false)
    expect(list.findAll('li')).toHaveLength(1)
    expect(list.text()).toContain('已保存')

    open.value = true
    await flushPromises()
    await list.get('[data-variant="upload"] button[aria-label="关闭提示"]').trigger('click')
    expect(open.value).toBe(false)
    expect(action).toHaveBeenCalledTimes(1)
  })

  it('expires a transient toast while a persistent sibling stays open', async () => {
    vi.useFakeTimers()
    const { open } = await fixture(300)
    await vi.advanceTimersByTimeAsync(301)
    expect(open.value).toBe(false)
    expect(wrapper.get('ol').text()).toBe('已保存')
  })
})
