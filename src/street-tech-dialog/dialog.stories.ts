import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { streetTechStoryWithPreset } from '../stories/theme-decorator'
import DialogSpecimen from './dialog-specimen.vue'
import { st_dialog_variants } from './types'

const meta = {
  id: 'mobile-dialog',
  title: '浮层与反馈/对话框',
  component: DialogSpecimen,
  decorators: [streetTechStoryWithPreset('acid')],
  args: { variant: 'plain' },
  argTypes: { variant: { type: 'string', control: 'select', options: st_dialog_variants } },
} satisfies Meta<typeof DialogSpecimen>

export default meta
type Story = StoryObj<typeof meta>

export const Plain: Story = { name: '基础分区' }
export const CutCorner: Story = { name: '右上切角', args: { variant: 'cut-corner' } }
export const Stepped: Story = { name: '正文抬阶', args: { variant: 'stepped' } }
