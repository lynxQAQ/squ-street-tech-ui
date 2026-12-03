import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Foundations from './foundations.vue'
import { streetTechStory } from './theme-decorator'

const meta = {
  id: 'mobile-foundations',
  title: '基础/设计变量',
  component: Foundations,
  decorators: [streetTechStory],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Foundations>

export default meta
export const FoundationsGuide: StoryObj<typeof meta> = { name: '颜色、轮廓与层次' }
