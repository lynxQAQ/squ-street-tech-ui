import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import { streetTechStory } from '../stories/theme-decorator'
import { StInput } from './index'

const meta = {
  id: 'mobile-st-input',
  title: '操作与表单/输入框',
  component: StInput,
  decorators: [streetTechStory],
  tags: ['autodocs'],
  args: { disabled: false, invalid: false },
  render: args => ({
    components: { StInput },
    setup() {
      const value = ref('')
      return { args, value }
    },
    template: `
      <label class="grid max-w-sm gap-[10px]">
        频道代号
        <StInput v-model="value" v-bind="args" placeholder="如 Sector 07">
          <template #leading><span aria-hidden="true">#</span></template>
        </StInput>
      </label>`,
  }),
} satisfies Meta<typeof StInput>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}
export const Disabled: Story = { args: { disabled: true } }
export const Invalid: Story = {
  render: () => ({
    components: { StInput },
    setup() { return { value: ref('') } },
    template: `
      <div class="grid max-w-sm gap-[10px]">
        <label for="st-channel-code">频道代号</label>
        <StInput id="st-channel-code" v-model="value" :invalid="!value"
          aria-describedby="st-channel-code-hint" required />
        <small id="st-channel-code-hint">{{ value ? '可用' : '请输入频道代号' }}</small>
      </div>`,
  }),
}
