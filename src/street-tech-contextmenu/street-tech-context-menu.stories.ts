import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import { default_menu_item_variant } from '../shared/menu-item-variant'
import { streetTechStory } from '../stories/theme-decorator'
import { StButton } from '../street-tech-button'
import { st_option_variants } from '../street-tech-option/types'
import {
  StContextMenu,
  StContextMenuContent,
  StContextMenuItem,
  StContextMenuSeparator,
  StContextMenuSub,
  StContextMenuSubContent,
  StContextMenuSubTrigger,
  StContextMenuTrigger,
} from './index'

const meta = {
  id: 'mobile-street-tech-context-menu',
  title: '浮层与反馈/上下文菜单',
  component: StContextMenuContent,
  decorators: [streetTechStory],
  tags: ['autodocs'],
  args: { itemVariant: default_menu_item_variant },
  argTypes: { itemVariant: { type: 'string', control: 'select', options: st_option_variants } },
  parameters: {
    docs: {
      description: {
        component: '在触发区右击以打开操作菜单，触屏设备支持长按。 默认挂载到最近的 StTheme。Content 的 to 可指定元素或选择器，浮层继承目标位置的主题。',
      },
    },
  },
} satisfies Meta<typeof StContextMenuContent>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  render: args => ({
    components: {
      StButton,
      StContextMenu,
      StContextMenuContent,
      StContextMenuItem,
      StContextMenuSeparator,
      StContextMenuSub,
      StContextMenuSubContent,
      StContextMenuSubTrigger,
      StContextMenuTrigger,
    },
    setup() {
      const status = ref('')
      const muted = ref(false)
      return { args, status, muted }
    },
    template: `
      <div class="flex min-h-52 flex-col items-start gap-[10px]">
        <StContextMenu>
          <StContextMenuTrigger as-child>
            <StButton variant="secondary">右击或长按此条目</StButton>
          </StContextMenuTrigger>
          <StContextMenuContent v-bind="args" aria-label="频道操作">
            <StContextMenuItem @select="status = '已标记为已读'">标记为已读</StContextMenuItem>
            <StContextMenuItem v-model="muted" @update:model-value="status = $event ? '已静音此频道' : '已恢复频道声音'">
              静音频道
            </StContextMenuItem>
            <StContextMenuItem disabled>管理成员</StContextMenuItem>
            <StContextMenuSub>
              <StContextMenuSubTrigger>移动到分组</StContextMenuSubTrigger>
              <StContextMenuSubContent aria-label="移动到分组">
                <StContextMenuItem @select="status = '已移到工作区'">工作区</StContextMenuItem>
                <StContextMenuItem @select="status = '已移到收藏夹'">收藏夹</StContextMenuItem>
              </StContextMenuSubContent>
            </StContextMenuSub>
            <StContextMenuSeparator />
            <StContextMenuItem tone="danger" @select="status = '已移出收藏'">
              移出收藏
            </StContextMenuItem>
          </StContextMenuContent>
        </StContextMenu>
        <output class="text-sm text-[var(--st-muted)]">{{ status }}</output>
      </div>`,
  }),
}
