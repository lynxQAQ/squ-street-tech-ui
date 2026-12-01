import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref, watch } from 'vue'
import { streetTechStory } from '../stories/theme-decorator'
import { StButton, StButtonGroup, StButtonGroupItem } from '../street-tech-button'
import { StDrawer, StWheelPicker } from './index'

const meta = {
  id: 'mobile-drawer',
  title: '浮层与反馈/底部抽屉',
  component: StDrawer,
  decorators: [streetTechStory],
  args: { title: '选择排练时长' },
} satisfies Meta<typeof StDrawer>

export default meta
type Story = StoryObj<typeof meta>

export const WheelPicker: Story = {
  name: '滚轮选择器',
  render: args => ({
    components: { StButton, StButtonGroup, StButtonGroupItem, StDrawer, StWheelPicker },
    setup() {
      const open = ref(false)
      const duration = ref(45)
      const draft = ref(duration.value)
      const options = [15, 30, 45, 60, 75, 90].map(value => ({ value, label: String(value) }))
      watch(open, (is_open) => {
        if (is_open)
          draft.value = duration.value
      })
      function confirm() {
        duration.value = draft.value
        open.value = false
      }
      return { args, open, duration, draft, options, confirm }
    },
    template: `
      <StDrawer v-bind="args" v-model:open="open">
        <template #trigger>
          <StButton variant="outline">排练时长 · {{ duration }} 分钟</StButton>
        </template>
        <StWheelPicker v-model="draft" label="分钟" :options="options" />
        <template #footer>
          <StButtonGroup label="排练时长" :height="44">
            <StButtonGroupItem @click="open = false">取消</StButtonGroupItem>
            <StButtonGroupItem variant="primary" @click="confirm">确认</StButtonGroupItem>
          </StButtonGroup>
        </template>
      </StDrawer>`,
  }),
}
