import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { useArgs } from 'storybook/preview-api'
import { streetTechStory } from '../stories/theme-decorator'
import { StSegmentedControl } from './index'

const meta = {
  id: 'mobile-segmented-control',
  title: '导航/分段选择器',
  component: StSegmentedControl,
  tags: ['autodocs'],
  decorators: [streetTechStory],
  args: {
    modelValue: 'play',
    options: [
      { label: '体验', value: 'play' },
      { label: '创作', value: 'create' },
      { label: '审阅', value: 'review', disabled: true },
    ],
  },
} satisfies Meta<typeof StSegmentedControl>

export default meta
type Story = StoryObj<typeof meta>

export const Modes: Story = {
  render: (args) => {
    const [, update_args] = useArgs()
    return {
      components: { StSegmentedControl },
      setup() {
        const select = (value: string) => update_args({ modelValue: value })
        return { args, select }
      },
      template: `
        <StSegmentedControl class="max-w-[340px]" v-bind="args" aria-label="工作模式"
          @update:model-value="select">
          <template #icon="{ option }">
            <DemoIcon :name="{
              'mouse': option.value === 'play',
              'pencil': option.value === 'create',
              'lock': option.value === 'review',
            }" />
          </template>
        </StSegmentedControl>`,
    }
  },
}
