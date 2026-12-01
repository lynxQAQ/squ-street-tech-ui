import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import { streetTechStory } from '../stories/theme-decorator'
import FrameGallery from './frame-gallery.vue'
import OptionStates from '../street-tech-option/option-states.vue'
import {
  StListRow,
  StNavItem,
  StSidebar,
  StSidebarContent,
  StSidebarFooter,
  StSidebarHeader,
} from './index'

const meta = {
  id: 'mobile-sidebar',
  title: '导航/侧栏与列表',
  component: StSidebar,
  decorators: [streetTechStory],
  tags: ['autodocs'],
} satisfies Meta<typeof StSidebar>

export default meta
type Story = StoryObj<typeof meta>

export const ItemStates: Story = {
  name: '列表项状态对照',
  render: () => ({ components: { OptionStates }, template: '<OptionStates />' }),
}

export const Navigation: Story = {
  render: () => ({
    components: { StListRow, StNavItem, StSidebar, StSidebarContent, StSidebarFooter, StSidebarHeader },
    setup() {
      const current = ref('发现')
      const destinations = [
        { label: '发现', icon: 'house' },
        { label: '通讯', icon: 'book-open' },
        { label: '通知', icon: 'bolt' },
      ]
      const spaces = [
        '屋顶排练室',
        '工业区演出筹备小组与后台协调中心',
        '环线车库',
        '通宵便利店',
        '夜间飞行',
        '南岸舞台',
        '街角电台',
        '高架桥下',
        '雨巷画廊',
        '地下俱乐部',
      ]
      return { current, destinations, spaces }
    },
    template: `
      <StSidebar class="h-[min(580px,80dvh)] max-w-[260px]" aria-label="工作区">
        <StSidebarHeader><b>城市频道</b></StSidebarHeader>
        <StSidebarContent navigation-label="导航" list-label="空间" scroll-label="空间列表">
          <template #navigation>
            <StNavItem v-for="item in destinations" :key="item.label" :active="current === item.label"
              @click="current = item.label">
              <template #leading><DemoIcon :name="item.icon" /></template>
              {{ item.label }}
              <template v-if="item.label === '通知'" #trailing><span aria-label="2 条未读">2</span></template>
            </StNavItem>
          </template>
          <StNavItem v-for="space in spaces" :key="space" compact :active="current === space"
            @click="current = space">
            <template #leading><DemoIcon name="eye" /></template>
            {{ space }}
          </StNavItem>
        </StSidebarContent>
        <StSidebarFooter><StListRow title="编动的纸纱" description="在线" /></StSidebarFooter>
      </StSidebar>`,
  }),
}

export const ListRows: Story = {
  render: () => ({
    components: { StListRow },
    setup() {
      const current = ref('舞台灯光色板')
      return { current, threads: ['舞台灯光色板', '周六音轨校对', '候场区布置'] }
    },
    template: `
      <div class="grid max-w-[340px] gap-[5px]">
        <StListRow v-for="title in threads" :key="title" :title="title" description="制作组"
          interactive :active="current === title" @click="current = title">
          <template #leading><DemoIcon name="book-open" /></template>
          <template #trailing><time datetime="21:30">21:30</time></template>
        </StListRow>
      </div>`,
  }),
}

export const Frames: Story = {
  name: '六种导航框体',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  render: () => ({ components: { FrameGallery }, template: '<FrameGallery />' }),
}
