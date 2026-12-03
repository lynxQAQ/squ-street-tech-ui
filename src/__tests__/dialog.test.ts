import type { VueWrapper } from '@vue/test-utils'
import type { StDialogVariant } from '../street-tech-dialog'
import { DOMWrapper, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, ref } from 'vue'
import StTheme from '../st-theme.vue'
import { StButton } from '../street-tech-button'
import { st_dialog_variants, StDialog } from '../street-tech-dialog'

let wrapper: VueWrapper | undefined

afterEach(() => {
  wrapper?.unmount()
  document.body.replaceChildren()
})

async function fixture(to?: HTMLElement) {
  const open = ref(false)
  const description = ref<string>()
  const variant = ref<StDialogVariant>('plain')
  const id = ref<string>()
  wrapper = mount(defineComponent({
    components: { StTheme, StButton, StDialog },
    setup: () => ({ open, description, variant, id, to }),
    template: `<StTheme preset="project"><StTheme preset="acid">
      <StDialog v-model:open="open" :id="id" title="现场返听" :description="description" :variant="variant"
        :to="to" class="w-72 p-4" style="--st-cut: 5px" overlay-class="backdrop-blur-none"
        header-class="items-start" :body-class="{ 'p-8': true }" footer-class="gap-4">
        <template #trigger><StButton>打开</StButton></template>
        检查监听信号
        <template #footer="{ close }"><StButton @click="close">返回</StButton></template>
      </StDialog>
    </StTheme></StTheme>`,
  }), { attachTo: document.body })
  const trigger = wrapper.get('button')
  trigger.element.focus()
  return { open, description, variant, id, trigger, body: new DOMWrapper(document.body) }
}

describe('street-tech dialog', () => {
  it('groups labelled actions and reserves the primary variant for confirmation', async () => {
    const onConfirm = vi.fn()
    wrapper = mount(StDialog, {
      attachTo: document.body,
      props: { title: '方案', open: true, cancelLabel: '返回', confirmLabel: '保存', confirmDisabled: true, onConfirm },
    })
    await flushPromises()
    const body = new DOMWrapper(document.body)
    const actions = body.get('footer .st-button-group')
    const [cancel, confirm] = actions.findAll<HTMLButtonElement>('button')
    expect(cancel!.text()).toBe('返回')
    expect(cancel!.attributes('data-variant')).not.toBe('primary')
    expect(confirm!.text()).toBe('保存')
    expect(confirm!.attributes('data-variant')).toBe('primary')
    confirm!.element.click()
    expect(onConfirm).not.toHaveBeenCalled()
    await wrapper.setProps({ confirmDisabled: false })
    confirm!.element.click()
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(body.find('[role="dialog"]').exists()).toBe(true)
    cancel!.element.click()
    expect(wrapper.emitted('update:open')).toEqual([[false]])
  })

  it('only renders the requested footer actions and close control', async () => {
    wrapper = mount(StDialog, {
      props: { title: '场景预览', open: true, closable: false, closeLabel: '关闭预览' },
      attachTo: document.body,
    })
    await flushPromises()
    const body = new DOMWrapper(document.body)
    expect(body.find('footer').exists()).toBe(false)
    expect(body.find('button[aria-label="关闭预览"]').exists()).toBe(false)
    await wrapper.setProps({ confirmLabel: '知道了', closable: true })
    expect(body.findAll('footer button')).toHaveLength(1)
    expect(body.get('footer button').attributes('data-variant')).toBe('primary')
    expect(body.find('button[aria-label="关闭预览"]').exists()).toBe(true)
  })

  it('associates the trigger with the rendered dialog when the caller supplies an id', async () => {
    const { id, trigger, body } = await fixture()
    id.value = 'channel-monitor'
    await trigger.trigger('click')
    await flushPromises()
    const dialog = body.get('[role="dialog"]')
    expect(dialog.attributes('id')).toBe('channel-monitor')
    expect(trigger.attributes('aria-controls')).toBe(dialog.attributes('id'))
  })

  it('applies overrides to the requested parts in an explicit portal target', async () => {
    const target = document.createElement('section')
    document.body.appendChild(target)
    const { open } = await fixture(target)
    open.value = true
    await flushPromises()
    const portal = new DOMWrapper(target)
    const dialog = portal.get<HTMLElement>('[role="dialog"]')
    expect(dialog.classes()).toEqual(expect.arrayContaining(['st-dialog', 'w-72', 'p-4']))
    expect(dialog.classes()).not.toContain('p-[var(--st-dialog-gap)]')
    expect(dialog.element.style.getPropertyValue('--st-cut')).toBe('5px')
    expect(dialog.get('header').classes()).toContain('items-start')
    expect(dialog.get('.st-dialog__body').classes()).toContain('p-8')
    expect(dialog.get('footer').classes()).toContain('gap-4')
    const overlay = portal.get('.st-dialog-scrim')
    expect(overlay.classes()).toContain('backdrop-blur-none')
    expect(overlay.classes()).not.toContain('backdrop-blur-[5px]')
  })

  it('opens from the trigger in the nearest theme and returns focus on Escape', async () => {
    const { open, trigger, body } = await fixture()
    await trigger.trigger('click')
    await flushPromises()
    const dialog = body.get('[role="dialog"]')
    expect(open.value).toBe(true)
    expect(trigger.attributes('aria-controls')).toBe(dialog.attributes('id'))
    expect(dialog.element.closest('.st-theme')?.getAttribute('data-st-preset')).toBe('acid')
    expect(document.getElementById(dialog.attributes('aria-labelledby')!)?.textContent).toContain('现场返听')
    expect(dialog.attributes('aria-describedby')).toBeUndefined()
    expect(dialog.text()).toContain('检查监听信号')
    await vi.waitFor(() => expect(dialog.element.contains(document.activeElement)).toBe(true))
    await dialog.trigger('keydown', { key: 'Escape' })
    await vi.waitFor(() => {
      expect(open.value).toBe(false)
      expect(body.find('[role="dialog"]').exists()).toBe(false)
      expect(document.activeElement).toBe(trigger.element)
    })
  })

  it.each(st_dialog_variants)('%s supports external open, labelled description, footer action and close control', async (layout) => {
    const { open, description, variant, body } = await fixture()
    description.value = '正在使用本地混音'
    variant.value = layout
    open.value = true
    await flushPromises()
    const dialog = body.get('[role="dialog"]')
    expect(document.getElementById(dialog.attributes('aria-describedby')!)?.textContent).toContain(description.value)
    expect(dialog.attributes('data-layout')).toBe(layout)
    expect(dialog.get('.st-dialog__texture').attributes('data-preset')).toBe('twill')
    await dialog.get('footer button').trigger('click')
    await vi.waitFor(() => expect(body.find('[role="dialog"]').exists()).toBe(false))
    expect(open.value).toBe(false)
    open.value = true
    await flushPromises()
    await body.get('button[aria-label="关闭弹窗"]').trigger('click')
    expect(open.value).toBe(false)
  })
})
