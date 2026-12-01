import type { Meta, StoryObj } from '@storybook/vue3-vite'
import MobileOverview from './mobile-overview.vue'

const meta = {
  id: 'mobile-street-tech',
  title: '基础/组件总览',
  component: MobileOverview,
  args: { radius: 12, preset: 'project', light: false },
  argTypes: {
    radius: { name: '基础圆角 (px)', control: { type: 'range', min: 0, max: 28, step: 1 } },
    preset: { name: '强调色', type: 'string', control: 'inline-radio', options: ['project', 'acid'] },
    light: { name: '浅色主题', control: 'boolean' },
  },
} satisfies Meta<typeof MobileOverview>

export default meta
export const Overview: StoryObj<typeof meta> = { name: '移动端组件总览' }
