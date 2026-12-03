import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { streetTechStoryWithPreset } from '../stories/theme-decorator'
import { StSectionHeading } from './index'

const meta = {
  id: 'mobile-layout',
  title: '容器与媒体/分区标题',
  component: StSectionHeading,
  decorators: [streetTechStoryWithPreset('acid')],
  tags: ['autodocs'],
} satisfies Meta<typeof StSectionHeading>

export default meta
type Story = StoryObj<typeof meta>

export const SectionHeading: Story = {
  render: args => ({
    components: { StSectionHeading },
    setup: () => ({ args }),
    template: `
      <StSectionHeading v-bind="args" class="max-w-[360px]">
        演出队列
        <template #actions><span class="text-xs text-[var(--st-muted)]">4 条线程</span></template>
      </StSectionHeading>`,
  }),
}

