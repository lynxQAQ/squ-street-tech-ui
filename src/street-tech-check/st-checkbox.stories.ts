import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import { streetTechStory } from '../stories/theme-decorator'
import { StCheckbox } from './index'

const meta = {
  id: 'mobile-st-checkbox',
  title: '操作与表单/复选框',
  component: StCheckbox,
  decorators: [streetTechStory],
  tags: ['autodocs'],
} satisfies Meta<typeof StCheckbox>

export default meta
type Story = StoryObj<typeof meta>

export const SelectChannels: Story = {
  render: () => ({
    components: { StCheckbox },
    setup() {
      const channel_names = ['舞台', '创作']
      const channels = ref([true, false])
      return { channels, channel_names }
    },
    template: `
      <fieldset class="grid gap-[10px]">
        <legend class="mb-[10px] font-bold">通知订阅</legend>
        <label class="flex items-center gap-[10px]">
          <StCheckbox
            :model-value="channels.every(Boolean) || (channels.some(Boolean) && 'indeterminate')"
            @update:model-value="channels = channels.map(() => $event === true)"
          />全部频道
        </label>
        <label v-for="(name, i) in channel_names" :key="name" class="flex items-center gap-[10px]">
          <StCheckbox v-model="channels[i]" />{{ name }}
        </label>
        <label class="flex items-center gap-[10px]">
          <StCheckbox disabled />已归档
        </label>
      </fieldset>`,
  }),
}
