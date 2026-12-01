import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { streetTechStory } from './theme-decorator'
import Workbench from './workbench.vue'

const meta = {
  id: 'mobile-workbench',
  title: '组合场景/频道工作台',
  component: Workbench,
  decorators: [streetTechStory],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Workbench>

export default meta
export const WorkbenchPreview: StoryObj<typeof meta> = { name: '频道与舞台' }
