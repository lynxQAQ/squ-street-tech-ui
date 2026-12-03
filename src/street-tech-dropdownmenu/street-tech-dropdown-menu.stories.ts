import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import { default_menu_item_variant } from '../shared/menu-item-variant'
import { streetTechStory } from '../stories/theme-decorator'
import { StButton } from '../street-tech-button'
import { st_option_variants } from '../street-tech-option/types'
import {
  StDropdownMenu,
  StDropdownMenuContent,
  StDropdownMenuItem,
  StDropdownMenuSeparator,
  StDropdownMenuSub,
  StDropdownMenuSubContent,
  StDropdownMenuSubTrigger,
  StDropdownMenuTrigger,
} from './index'

const meta = {
  id: 'mobile-street-tech-dropdown-menu',
  title: '浮层与反馈/下拉菜单',
  component: StDropdownMenuContent,
  decorators: [streetTechStory],
  tags: ['autodocs'],
  args: { itemVariant: default_menu_item_variant },
  argTypes: { itemVariant: { type: 'string', control: 'select', options: st_option_variants } },
  parameters: {
    docs: {
      description: {
        component: '操作按钮触发菜单，支持方向键选择和 Escape 关闭。 默认挂载到最近的 StTheme。Content 的 to 可指定元素或选择器，浮层继承目标位置的主题。',
      },
    },
  },
} satisfies Meta<typeof StDropdownMenuContent>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  render: args => ({
    components: {
      StButton,
      StDropdownMenu,
      StDropdownMenuContent,
      StDropdownMenuItem,
      StDropdownMenuSeparator,
      StDropdownMenuSub,
      StDropdownMenuSubContent,
      StDropdownMenuSubTrigger,
      StDropdownMenuTrigger,
    },
    setup() {
      const status = ref('')
      const muted = ref(false)
      return { args, status, muted }
    },
    template: `
      <div class="flex min-h-52 flex-col items-start gap-[10px]">
        <StDropdownMenu>
          <StDropdownMenuTrigger as-child>
            <StButton variant="secondary">频道操作</StButton>
          </StDropdownMenuTrigger>
          <StDropdownMenuContent v-bind="args" aria-label="频道操作">
            <StDropdownMenuItem @select="status = '已标记为已读'">标记为已读</StDropdownMenuItem>
            <StDropdownMenuItem v-model="muted" @update:model-value="status = $event ? '已静音此频道' : '已恢复频道声音'">
              静音频道
            </StDropdownMenuItem>
            <StDropdownMenuItem disabled>管理成员</StDropdownMenuItem>
            <StDropdownMenuSub>
              <StDropdownMenuSubTrigger>移动到分组</StDropdownMenuSubTrigger>
              <StDropdownMenuSubContent aria-label="移动到分组">
                <StDropdownMenuItem @select="status = '已移到工作区'">工作区</StDropdownMenuItem>
                <StDropdownMenuItem @select="status = '已移到收藏夹'">收藏夹</StDropdownMenuItem>
              </StDropdownMenuSubContent>
            </StDropdownMenuSub>
            <StDropdownMenuSeparator />
            <StDropdownMenuItem tone="danger" @select="status = '已移出收藏'">
              移出收藏
            </StDropdownMenuItem>
          </StDropdownMenuContent>
        </StDropdownMenu>
        <output class="text-sm text-[var(--st-muted)]">{{ status }}</output>
      </div>`,
  }),
}
