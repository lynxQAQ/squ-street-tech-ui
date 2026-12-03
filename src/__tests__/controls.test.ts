import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { StCheckbox } from '../street-tech-check'
import { StInput } from '../street-tech-input'
import { StSlider } from '../street-tech-slider'

describe('street-tech form controls', () => {
  it.each([
    { min: 0.05, step: 0.2, expected: 0.25 },
    { min: 1e-7, step: 2e-7, expected: 3e-7 },
  ])('keeps the slider on its step grid from $min in increments of $step', async ({ min, step, expected }) => {
    const slider = mount(StSlider, { props: { label: 'Gain', min, max: 1.05, step } })
    await nextTick()
    const thumb = slider.get('[role="slider"]')
    await thumb.trigger('keydown', { key: 'ArrowRight' })
    expect(thumb.attributes('aria-valuenow')).toBe(String(expected))
    expect(slider.emitted('valueCommit')).toEqual([[[expected]]])
  })

  it('starts an uncontrolled slider within a nonzero range', async () => {
    const slider = mount(StSlider, { props: { label: 'Gain', min: 20, max: 40 } })
    await nextTick()
    const thumb = slider.get('[role="slider"]')
    expect(thumb.attributes('aria-valuenow')).toBe('20')
    await thumb.trigger('keydown', { key: 'ArrowRight' })
    expect(thumb.attributes('aria-valuenow')).toBe('21')
  })

  it.each(['standard', 'stripe-rail'] as const)('keeps %s inert on an invalid step or range', async (variant) => {
    const slider = mount(StSlider, { props: { variant, label: 'Gain', step: 0 } })
    await nextTick()
    const thumb = slider.get('[role="slider"]')
    await thumb.trigger('keydown', { key: 'ArrowRight' })
    expect(slider.emitted('update:modelValue')).toBeUndefined()
    await slider.setProps({ min: 0, max: 0, step: 1 })
    expect(slider.find('[role="slider"]').exists()).toBe(false)
    expect(slider.emitted('valueCommit')).toBeUndefined()
    await slider.setProps({ max: 10 })
    await slider.get('[role="slider"]').trigger('keydown', { key: 'ArrowRight' })
    expect(slider.emitted('valueCommit')).toEqual([[[1]]])
  })

  it('does not submit a mixed checkbox as checked or satisfy a required field', async () => {
    const form = document.createElement('form')
    document.body.appendChild(form)
    const wrapper = mount(StCheckbox, {
      attachTo: form,
      props: { modelValue: 'indeterminate', name: 'consent', value: 'yes', required: true },
    })
    try {
      await nextTick()
      await wrapper.setProps({ modelValue: true })
      expect(new FormData(form).get('consent')).toBe('yes')
      expect(form.checkValidity()).toBe(true)
      await wrapper.setProps({ modelValue: false })
      expect(new FormData(form).has('consent')).toBe(false)
      await wrapper.setProps({ value: { id: 3 }, modelValue: true })
      expect([...new FormData(form)]).toEqual([['consent[id]', '3']])
      await wrapper.setProps({ modelValue: 'indeterminate' })
      expect([...new FormData(form)]).toEqual([])
      expect(form.checkValidity()).toBe(false)
    }
    finally {
      wrapper.unmount()
      form.remove()
    }
  })

  it('validates an unnamed required checkbox and directs focus to its visible control', async () => {
    const form = document.createElement('form')
    document.body.appendChild(form)
    const wrapper = mount(StCheckbox, { attachTo: form, props: { required: true } })
    try {
      expect(form.checkValidity()).toBe(false)
      wrapper.get('input').element.focus()
      expect(document.activeElement).toBe(wrapper.get('[role="checkbox"]').element)
      await wrapper.setProps({ modelValue: 'indeterminate' })
      expect(form.checkValidity()).toBe(false)
      await wrapper.setProps({ disabled: true })
      expect(form.checkValidity()).toBe(true)
      await wrapper.setProps({ disabled: false, modelValue: true })
      expect(form.checkValidity()).toBe(true)
    }
    finally {
      wrapper.unmount()
      form.remove()
    }
  })

  it('bubbles checked and unchecked values to native form listeners', async () => {
    const form = document.createElement('form')
    document.body.appendChild(form)
    const changes: [string, boolean][] = []
    form.addEventListener('change', (event) => {
      const field = event.target as HTMLInputElement
      changes.push([field.name, field.checked])
    })
    const wrapper = mount(StCheckbox, { attachTo: form, props: { name: 'terms', required: true } })
    try {
      await wrapper.get('[role="checkbox"]').trigger('click')
      await wrapper.get('[role="checkbox"]').trigger('click')
      expect(changes).toEqual([['terms', true], ['terms', false]])
    }
    finally {
      wrapper.unmount()
      form.remove()
    }
  })

  it('styles the input wrapper and the native field independently', async () => {
    const wrapper = mount(StInput, {
      props: {
        inputClass: ['h-12', { 'px-3': true }],
        wrapperStyle: { maxWidth: '16rem' },
      },
      attrs: { class: 'w-full', style: { textAlign: 'right' } },
    })
    const field = wrapper.get('input')
    expect(wrapper.classes()).toContain('w-full')
    expect(wrapper.get('div').element.style.maxWidth).toBe('16rem')
    expect(field.element.style.textAlign).toBe('right')
    expect(field.classes()).toContain('h-12')
    expect(field.classes()).not.toContain('h-[var(--st-height-md)]')
    await wrapper.setProps({ inputClass: 'h-8' })
    expect(field.classes()).toContain('h-8')
    expect(field.classes()).not.toContain('h-12')
  })

  it('forwards native attributes to the text input and emits typed values', async () => {
    const wrapper = mount(StInput, {
      props: { invalid: true, modelValue: 'Stage' },
      attrs: { 'id': 'channel', 'aria-describedby': 'hint', 'name': 'channel' },
      slots: { leading: '#', trailing: '↵' },
    })
    const field = wrapper.get('input')
    expect(field.attributes()).toMatchObject({
      'id': 'channel',
      'aria-describedby': 'hint',
      'aria-invalid': 'true',
      'name': 'channel',
    })
    expect(field.element.value).toBe('Stage')
    await field.setValue('Studio')
    expect(wrapper.emitted('update:modelValue')).toEqual([['Studio']])
    await wrapper.setProps({ disabled: true })
    expect(field.element.disabled).toBe(true)
  })

  it('clears the mixed state on activation and ignores disabled clicks', async () => {
    const wrapper = mount(StCheckbox, {
      props: { modelValue: 'indeterminate', indicatorClass: 'text-current' },
    })
    const checkbox = wrapper.get('[role="checkbox"]')
    expect(checkbox.get('[aria-hidden="true"]').classes()).toContain('text-current')
    expect(checkbox.attributes('aria-checked')).toBe('mixed')
    await checkbox.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
    await wrapper.setProps({ modelValue: true })
    expect(checkbox.attributes('aria-checked')).toBe('true')
    await wrapper.setProps({ disabled: true })
    await checkbox.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
  })

  it.each(['standard', 'stripe-rail', 'charge-frame'] as const)('%s names range thumbs and commits keyboard steps', async (variant) => {
    const wrapper = mount(StSlider, {
      props: { variant, label: ['Minimum', 'Maximum'], modelValue: [20, 60], step: 5 },
    })
    await nextTick()
    const thumbs = wrapper.findAll('[role="slider"]')
    expect(thumbs.map(thumb => thumb.attributes('aria-label'))).toEqual(['Minimum', 'Maximum'])
    const upper_thumb = thumbs[1]!
    await upper_thumb.trigger('focus')
    await upper_thumb.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('update:modelValue')).toEqual([[[20, 65]]])
    expect(wrapper.emitted('valueCommit')).toEqual([[[20, 65]]])
    await wrapper.setProps({ disabled: true })
    await upper_thumb.trigger('keydown', { key: 'End' })
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
  })

  it('steps an uncontrolled HUD on its fractional grid and honours the final partial step', async () => {
    const wrapper = mount(StSlider, {
      props: {
        label: '能量',
        variant: 'ability-slots',
        defaultValue: [0.45],
        min: 0.05,
        max: 0.6,
        step: 0.2,
      },
    })
    const increase = wrapper.get('button[aria-label="增加能量"]')
    await increase.trigger('click')
    expect(wrapper.get('[role="slider"]').attributes('aria-valuenow')).toBe('0.6')
    expect(increase.attributes('disabled')).toBeDefined()
    await wrapper.get('button[aria-label="减少能量"]').trigger('click')
    expect(wrapper.emitted('valueCommit')).toEqual([[[0.6]], [[0.45]]])
    expect(wrapper.emitted('update:modelValue')).toEqual([[[0.6]], [[0.45]]])
    await wrapper.setProps({ variant: 'standard' })
    expect(wrapper.get('[role="slider"]').attributes('aria-valuenow')).toBe('0.45')
  })

  it('follows external HUD values and keeps disabled and range controls consistent', async () => {
    const wrapper = mount(StSlider, {
      props: { variant: 'charge-dial', label: '充能', modelValue: [70], step: 5 },
    })
    await wrapper.get('button[aria-label="增加充能"]').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[[75]]])
    expect(wrapper.get('[role="slider"]').attributes('aria-valuenow')).toBe('70')
    await wrapper.setProps({ modelValue: [20, 75], disabled: true, variant: 'charge-bar' })
    expect(wrapper.findAll('button')).toHaveLength(0)
    const thumbs = wrapper.findAll('[role="slider"]')
    expect(thumbs.map(thumb => thumb.attributes('aria-valuenow'))).toEqual(['20', '75'])
    expect(thumbs.map(thumb => thumb.attributes('aria-label'))).toEqual(['充能 1', '充能 2'])
    await thumbs[1]!.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('valueCommit')).toEqual([[[75]]])
  })
})
