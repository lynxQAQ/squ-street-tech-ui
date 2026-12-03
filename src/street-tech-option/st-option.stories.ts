import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { useArgs } from 'storybook/preview-api'
import { streetTechStory } from '../stories/theme-decorator'
import OptionStates from './option-states.vue'
import StOption from './st-option.vue'
import { st_option_variants } from './types'

const meta = {
  id: 'mobile-st-option',
  title: '操作与表单/选项',
  component: StOption,
  decorators: [streetTechStory],
  tags: ['autodocs'],
  args: {
    variant: 'diagonal-block',
    selected: false,
    highlighted: false,
    disabled: false,
    tone: 'default',
    showDots: true,
    showStripes: false,
  },
  argTypes: {
    variant: { type: 'string', control: 'select', options: st_option_variants },
    tone: { type: 'string', control: 'select', options: ['default', 'danger'] },
    highlighted: { control: 'boolean', description: '固定显示悬停样式。' },
    selected: { control: 'boolean', description: '绑定 v-model:selected，点击或键盘激活可切换。' },
    asChild: { control: false, description: '将样式应用到唯一的子控件，由子控件管理交互。' },
  },
} satisfies Meta<typeof StOption>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  render: (args) => {
    const [, update_args] = useArgs()
    return {
      components: { StOption },
      setup: () => ({ args, select: (selected: boolean) => update_args({ selected }) }),
      template: `<div class="w-full max-w-64">
        <StOption v-bind="args" @update:selected="select">
          <DemoIcon name="book-open" />街角电台
        </StOption>
      </div>`,
    }
  },
}

export const States: Story = {
  name: '选项状态对照',
  parameters: { controls: { disable: true } },
  render: () => ({ components: { OptionStates }, template: '<OptionStates />' }),
}
