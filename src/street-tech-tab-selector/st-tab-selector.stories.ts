import { demoImage } from '../stories/demo-images'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { useArgs } from 'storybook/preview-api'
import { streetTechStoryWithPreset } from '../stories/theme-decorator'
import { st_tab_variants, StTabSelector } from './index'
import TabSelectorSpecimen from './tab-selector-specimen.vue'

const meta = {
  id: 'mobile-st-tab-selector',
  title: '导航/页签',
  component: StTabSelector,
  tags: ['autodocs'],
  decorators: [streetTechStoryWithPreset('acid')],
  args: {
    label: '任务中心',
    variant: 'segment-pill',
    size: 'md',
    disabled: false,
    modelValue: 'active',
    options: [
      { value: 'all', label: '全部' },
      { value: 'active', label: '进行中', badge: 2 },
      { value: 'done', label: '已完成' },
      { value: 'archived', label: '已归档', disabled: true },
    ],
  },
  argTypes: {
    variant: { type: 'string', control: 'select', options: st_tab_variants },
    size: { type: 'string', control: 'inline-radio', options: ['xs', 'sm', 'md', 'lg'] },
    options: { control: 'object' },
  },
} satisfies Meta<typeof StTabSelector>

export default meta
type Story = StoryObj<typeof meta>

export const Variants: Story = {
  name: '核心与扩展变式',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  render: () => ({ components: { TabSelectorSpecimen }, template: '<TabSelectorSpecimen />' }),
}

export const Playground: Story = {
  name: '交互与内容面板',
  render: (args) => {
    const [, update_args] = useArgs()
    const tasks: Record<string, string[]> = {
      all: ['收集电池', '采样电台信号', '开启维修站'],
      active: ['收集电池', '采样电台信号'],
      done: ['开启维修站'],
    }
    return {
      components: { StTabSelector },
      setup: () => ({ args, tasks, select: (value: string) => update_args({ modelValue: value }) }),
      template: `
        <StTabSelector v-bind="args" @update:model-value="select">
          <template #panel="{ option }">
            <ul v-if="tasks[option.value]?.length"
              class="mt-[10px] grid gap-[10px] border-s-2 border-[var(--st-accent)] ps-[16px]">
              <li v-for="task in tasks[option.value]" :key="task">{{ task }}</li>
            </ul>
            <p v-else>暂无任务</p>
          </template>
        </StTabSelector>`,
    }
  },
}

const render_strip: NonNullable<Story['render']> = (args) => {
  const [, update_args] = useArgs()
  return {
    components: { StTabSelector },
    setup: () => ({ args, select: (value: string) => update_args({ modelValue: value }) }),
    template: '<StTabSelector v-bind="args" class="max-w-sm" @update:model-value="select" />',
  }
}

export const PagedStrip: Story = {
  name: '嵌入式翻页栏',
  args: {
    variant: 'paged-strip', label: '编队成员', modelValue: 'vyn',
    options: [
      { value: 'vyn', label: '维恩', imageSrc: demoImage('profile-vyn-jojo-1', 'avatar'), badge: '1P' },
      { value: 'lulu', label: '露露', imageSrc: demoImage('profile-lulu-jojo-1', 'avatar') },
      { value: 'scout', label: '侦察员', imageSrc: demoImage('profile-vyn-disco-1', 'avatar') },
      { value: 'medic', label: '医师', imageSrc: demoImage('profile-lulu-disco-1', 'avatar') },
      { value: 'reserve', label: '后备' },
      { value: 'gear', label: '装备', imageSrc: demoImage('gear', 'avatar'), hideLabel: true },
      { value: 'settings', label: '设置', imageSrc: demoImage('settings', 'avatar') },
    ],
  },
  render: render_strip,
}

export const InsetSegment: Story = {
  name: '贴边分段页签',
  args: {
    variant: 'inset-segment', label: '编队编号', modelValue: '1',
    options: ['1', '2', '3', '4'].map(value => ({ value, label: value })),
    size: 'sm',
  },
  render: render_strip,
}
