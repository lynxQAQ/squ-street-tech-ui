import type { Meta, StoryObj } from '@storybook/vue3-vite'
import type { StToastPosition } from './types'
import { ref } from 'vue'
import { streetTechStoryWithPreset } from '../stories/theme-decorator'
import { StButton } from '../street-tech-button'
import { st_toast_variants, StToast, StToastRegion } from './index'
import ToastSpecimen from './toast-specimen.vue'

type ToastStoryArgs = InstanceType<typeof StToast>['$props'] & {
  position?: StToastPosition
  stacked?: boolean
}

const meta = {
  id: 'mobile-st-toast',
  title: '浮层与反馈/通知',
  component: StToast,
  tags: ['autodocs'],
  decorators: [streetTechStoryWithPreset('acid')],
  args: { title: '地图资源', description: '已同步至本地。', variant: 'info', compact: false },
  argTypes: {
    variant: { type: 'string', control: 'select', options: st_toast_variants },
    progress: { control: { type: 'number', min: 0, max: 100 } },
    position: { type: 'string', control: 'select', options: ['inline', 'top-right', 'top-center', 'center'] },
    stacked: { control: 'boolean' },
  },
  parameters: { controls: { include: ['position', 'compact', 'stacked'] } },
  render: (args: ToastStoryArgs) => ({
    components: { ToastSpecimen },
    setup: () => ({ args }),
    template: '<ToastSpecimen :position="args.position" :compact="args.compact" :stacked="args.stacked" />',
  }),
} satisfies Meta<ToastStoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const Gallery: Story = {}
export const Mini: Story = { args: { compact: true } }
export const Stacked: Story = { args: { stacked: true } }
export const TopRight: Story = { args: { position: 'top-right', stacked: true } }
export const Center: Story = { args: { position: 'center', stacked: true } }

export const Playground: Story = {
  name: '提示调试',
  args: { showDots: false, showStripes: false },
  parameters: {
    controls: {
      include: [
        'variant',
        'title',
        'description',
        'progress',
        'actionLabel',
        'compact',
        'showDots',
        'showStripes',
        'closable',
        'closeLabel',
      ],
    },
  },
  render: args => ({
    components: { StToast, StToastRegion, StButton },
    setup: () => ({ args, version: ref(0) }),
    template: `<div class="grid justify-items-start gap-[20px]">
      <StButton variant="secondary" size="sm" @click="version++">重新显示提示</StButton>
      <StToastRegion position="inline" :duration="Infinity">
        <StToast :key="args.variant + '-' + version" v-bind="args" />
      </StToastRegion>
    </div>`,
  }),
}
