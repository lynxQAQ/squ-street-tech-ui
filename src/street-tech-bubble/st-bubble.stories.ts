import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { streetTechStoryWithPreset } from '../stories/theme-decorator'
import BubbleSpecimen from './bubble-specimen.vue'
import { st_bubble_variants, StBubble } from './index'

const meta = {
  id: 'mobile-st-bubble',
  title: '浮层与反馈/消息气泡',
  component: StBubble,
  tags: ['autodocs'],
  decorators: [streetTechStoryWithPreset('acid')],
  args: { variant: 'speech', side: 'incoming', replyTo: '东门见？', status: 'online' },
  argTypes: {
    variant: { type: 'string', control: 'select', options: st_bubble_variants },
    side: { type: 'string', control: 'inline-radio', options: ['incoming', 'outgoing'] },
    status: { type: 'string', control: 'inline-radio', options: ['online', 'away', 'offline'] },
  },
} satisfies Meta<typeof StBubble>

export default meta
type Story = StoryObj<typeof meta>

export const Variants: Story = {
  name: '八种气泡',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  render: () => ({ components: { BubbleSpecimen }, template: '<BubbleSpecimen />' }),
}

export const Playground: Story = {
  name: '气泡调试',
  render: args => ({
    components: { StBubble },
    setup: () => ({ args }),
    template: '<StBubble v-bind="args">已到达东门。</StBubble>',
  }),
}
