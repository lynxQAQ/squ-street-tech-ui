import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { StLine } from '../street-tech-line'

it('sizes slash strokes in pixels independently of the tail and updates them from props', async () => {
  const line = mount(StLine, { props: { variant: 'slash-line' } })
  const strokes = () => line.findAll('svg').filter(svg => svg.find('rect').exists())
  expect(strokes().map(stroke => stroke.attributes('width'))).toEqual(['4', '4'])

  await line.setProps({ slashCount: 3, slashWidth: 6.5 })
  expect(strokes().map(stroke => stroke.attributes('width'))).toEqual(['6.5', '6.5', '6.5'])
  await line.setProps({ slashCount: 0 })
  expect(strokes()).toHaveLength(0)
  expect(line.find('svg path').exists()).toBe(true)
})

it('switches between mirrored Z strokes and restores the default underline', async () => {
  const line = mount(StLine)
  const ink = line.get('path')
  const straight = ink.attributes('d')
  expect(line.attributes('aria-hidden')).toBe('true')

  await line.setProps({ variant: 'z' })
  const z = ink.attributes('d')
  expect(z).toBeTruthy()
  expect(z).not.toBe(straight)

  await line.setProps({ variant: 'reverse-z' })
  expect(ink.attributes('d')).toBe(z)
  expect(ink.attributes('transform')).toBe('translate(240 0) scale(-1 1)')

  await line.setProps({ variant: undefined })
  expect(ink.attributes('d')).toBe(straight)
  expect(ink.attributes('transform')).toBeUndefined()
})
