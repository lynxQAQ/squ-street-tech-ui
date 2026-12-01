import type { Meta, StoryObj } from '@storybook/vue3-vite'
import MissionComms from './mission-comms.vue'
import { streetTechStoryWithPreset } from './theme-decorator'

const meta = {
  id: 'mobile-mission-comms',
  title: '组合场景/任务通讯',
  component: MissionComms,
  decorators: [streetTechStoryWithPreset('acid')],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof MissionComms>

export default meta
export const Rendezvous: StoryObj<typeof meta> = { name: '标记集合点' }
