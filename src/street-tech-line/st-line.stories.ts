import type { Meta, StoryObj } from '@storybook/vue3-vite'
import type { StLineVariant } from './types'
import { streetTechStoryWithPreset } from '../stories/theme-decorator'
import { st_line_variants, StLine } from './index'

const labels: Record<StLineVariant, string> = {
  'straight': '直线',
  'bridge': '桥线',
  'z': '正 Z',
  'reverse-z': '反 Z',
  'flick': '折返挑线',
  'double': '双划线',
  'slash-line': '双斜杠直线',
}

const meta = {
  id: 'mobile-st-line',
  title: '基础/分隔线',
  component: StLine,
  decorators: [streetTechStoryWithPreset('acid')],
  args: { variant: 'straight' },
  argTypes: {
    variant: { type: 'string', control: 'select', options: st_line_variants },
    slashCount: {
      if: { arg: 'variant', eq: 'slash-line' },
      name: '斜杠数量',
      control: { type: 'number', min: 0, max: 64, step: 1 },
    },
    slashWidth: {
      if: { arg: 'variant', eq: 'slash-line' },
      name: '单笔宽度（px）',
      control: { type: 'number', min: 0.5, step: 0.5 },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof StLine>

export default meta
type Story = StoryObj<typeof meta>

export const Gallery: Story = {
  name: '七种涂鸦线',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StLine },
    setup: () => ({ labels, st_line_variants }),
    template: `
      <ul class="m-0 grid max-w-3xl list-none gap-[10px] p-0 sm:grid-cols-2">
        <li v-for="variant in st_line_variants" :key="variant"
          class="grid gap-[20px] bg-[var(--st-panel)] p-[20px]">
          <span class="font-bold">{{ labels[variant] }}</span>
          <StLine :variant="variant" class="h-8 w-full max-w-60" />
        </li>
      </ul>`,
  }),
}

export const Underline: Story = {
  name: '标题下划线',
  args: { variant: 'flick' },
  render: args => ({
    components: { StLine },
    setup: () => ({ args }),
    template: `
      <h2 class="m-0 w-fit text-2xl font-bold italic">
        街区电台
        <StLine v-bind="args" class="h-3" />
      </h2>`,
  }),
}

export const SlashLine: Story = {
  name: '斜杠数量与宽度',
  args: { variant: 'slash-line', slashCount: 2, slashWidth: 4 },
  render: args => ({
    components: { StLine },
    setup: () => ({ args }),
    template: `
      <div class="grid max-w-lg gap-[20px]">
        <StLine v-bind="args" class="h-6 w-1/2" />
        <StLine v-bind="args" class="h-6 w-full" />
      </div>`,
  }),
}
