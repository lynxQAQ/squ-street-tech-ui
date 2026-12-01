import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { streetTechStoryWithPreset } from '../stories/theme-decorator'
import { StSectionHeading } from '../street-tech-layout'
import { st_scroll_variants, StScroll } from './index'
import ScrollSpecimen from './scroll-specimen.vue'
import ScrollbarGallery from './scrollbar-gallery.vue'

const meta = {
  id: 'mobile-scroll',
  title: '容器与媒体/滚动区',
  component: StScroll,
  decorators: [streetTechStoryWithPreset('acid')],
  tags: ['autodocs'],
  args: { variant: 'slim-rail', fade: true, fadeSize: 28 },
  argTypes: {
    variant: { description: '滚动条样式', type: 'string', control: 'select', options: st_scroll_variants },
    fade: { description: '底部渐隐', control: 'boolean' },
    fadeSize: { description: '渐隐高度（px）', control: { type: 'range', min: 0, max: 72, step: 2 } },
  },
  parameters: { layout: 'fullscreen', controls: { include: ['variant', 'fade', 'fadeSize'] } },
  render: args => ({
    components: { ScrollSpecimen },
    setup: () => ({ args }),
    template: '<ScrollSpecimen :variant="args.variant" :fade="args.fade" :fade-size="args.fadeSize" />',
  }),
} satisfies Meta<typeof StScroll>

export default meta
type Story = StoryObj<typeof meta>

export const ContentAreas: Story = { name: '六种内容场景' }
export const Natural: Story = { name: '自然滚动', args: { fade: false } }

export const Rails: Story = {
  name: '八种滚动条对照',
  parameters: { controls: { include: ['fade', 'fadeSize'] } },
  render: args => ({
    components: { ScrollbarGallery },
    setup: () => ({ args }),
    template: '<ScrollbarGallery :fade="args.fade" :fade-size="args.fadeSize" />',
  }),
}

export const Horizontal: Story = {
  name: '横向物资栏',
  parameters: { controls: { include: ['variant'] } },
  render: args => ({
    components: { StScroll, StSectionHeading },
    setup: () => ({
      args,
      bins: ['动力芯片', '寻路罗盘', '维修齿轮', '设备手册', '校准模组', '任务档案'],
    }),
    template: `
      <section class="grid max-w-[420px] gap-[12px] rounded-[var(--st-radius)] bg-[var(--st-panel)] p-[16px]">
        <StSectionHeading>领用清单</StSectionHeading>
        <StScroll orientation="horizontal" :variant="args.variant" label="领用清单">
          <ul class="m-0 flex w-max list-none gap-[8px] px-0 pb-[12px]">
            <li v-for="bin in bins" :key="bin"
              class="grid w-[110px] justify-items-center gap-[8px] bg-[var(--st-raised)] p-[12px]">
              <DemoIcon name="box" class="text-[var(--st-muted)]" />
              {{ bin }}
            </li>
          </ul>
        </StScroll>
      </section>`,
  }),
}
