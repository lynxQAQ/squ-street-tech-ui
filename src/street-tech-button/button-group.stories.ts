import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { streetTechStory } from '../stories/theme-decorator'
import GroupSpecimen from './button-group-specimen.vue'
import StButtonGroup from './st-button-group.vue'
import StButtonGroupItem from './st-button-group-item.vue'

type Args = InstanceType<typeof GroupSpecimen>['$props'] & { label: string }
const meta = {
  id: 'mobile-st-button-group',
  title: '操作与表单/按键组',
  component: StButtonGroup,
  subcomponents: { StButtonGroupItem },
  tags: ['autodocs'],
  decorators: [streetTechStory],
  args: { label: '三键牌桌操作', angle: 12, height: 50, gap: 4 },
  argTypes: {
    label: { name: '组名称', control: 'text' },
    angle: { name: '斜缝角度', control: { type: 'range', min: 0, max: 24, step: 1 } },
    height: { name: '按键高度 (px)', control: { type: 'range', min: 44, max: 76, step: 2 } },
    gap: { name: '键间距 (px)', control: { type: 'range', min: 0, max: 12, step: 1 } },
    mainRatio: { name: '主键占比', control: { type: 'range', min: 1, max: 6, step: 0.5 } },
    markRatio: { name: '标记键占比', control: { type: 'range', min: 1, max: 4, step: 0.5 } },
    lastWidth: { name: '详情键宽度 (px)', control: { type: 'range', min: 44, max: 144, step: 2 } },
    lastFill: { name: '详情键底色', control: 'color' },
    lastInk: { name: '详情键文字色', control: 'color' },
  },
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

export const Specimen: Story = {
  name: '双键与三键',
  parameters: { controls: { disable: true } },
  render: () => ({ components: { GroupSpecimen }, template: '<GroupSpecimen />' }),
}

export const Playground: Story = {
  name: '宽度与单键样式',
  args: { mainRatio: 3, markRatio: 1, lastWidth: 72, lastFill: '#c7fa24', lastInk: '#171a10' },
  render: args => ({
    components: { GroupSpecimen },
    setup: () => ({ args }),
    template: '<GroupSpecimen playground v-bind="args" />',
  }),
}
