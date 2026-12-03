import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { check_sweep_bounds } from '../__tests__/sweep-bounds'
import { surface_defaults } from '../shared/surface-options'
import { streetTechStory } from '../stories/theme-decorator'
import ButtonSpecimen from './button-specimen.vue'
import SpecialButtonSpecimen from './special-button-specimen.vue'
import StButton from './street-tech-button.vue'
import SurfaceTuningDemo from './surface-tuning-demo.vue'

const meta = {
  id: 'mobile-street-tech-button',
  title: '操作与表单/按钮',
  component: StButton,
  decorators: [streetTechStory],
  tags: ['autodocs'],
  args: { ...surface_defaults, variant: 'primary', size: 'md', tone: 'default', iconWeight: 400 },
  argTypes: {
    variant: {
      type: 'string',
      control: 'select',
      options: [
        'primary',
        'secondary',
        'outline',
        'ghost',
        'link',
        'icon-top',
        'icon-left',
        'showcase',
        'pure',
        'graffiti',
        'outstanding',
        'progress',
        'launch',
      ],
    },
    size: { type: 'string', control: 'select', options: ['xs', 'sm', 'compact', 'md', 'lg', 'xl', '2xl'] },
    iconWeight: {
      name: '图标字重',
      type: 'number',
      control: { type: 'range', min: 100, max: 900, step: 100 },
    },
    progress: { control: { type: 'number', min: 0, step: 1 }, description: '进度按键已点亮的格数。' },
    max: { control: { type: 'number', min: 1, step: 1 }, description: '进度按键等分的总格数。' },
    contour: { control: 'object', description: '默认使用主题圆角。设置 contour 可启用切角。intensity 调整切角与缺口深度，points 调整缺口数量。' },
    texture: { control: 'object', description: '可传预设名、图片 URL、File，或 { preset / src / image, width, height, intensity, size }。在「基础 → 表面纹理」可以试用。' },
    hoverLight: { control: 'boolean', description: '指针经过的一侧大范围微微提亮。' },
    showDots: { control: 'boolean', description: '在键面一侧加入渐隐网点。' },
    showStripes: { control: 'boolean', description: '在键面一侧加入同色斜纹。' },
    hoverSweep: { control: 'boolean', description: '鼠标移入时，斜高光从左向右掠过一次。每个控件独立节流一秒。' },
    tone: { type: 'string', control: 'select', options: ['default', 'danger', 'warning', 'success'] },
  },
} satisfies Meta<typeof StButton>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  args: { progress: 2, max: 6 },
  render: args => ({
    components: { StButton },
    setup: () => ({ args }),
    template: `<StButton v-bind="args" aria-label="进入舞台">
      <template #leading><DemoIcon name="sparkles" /></template>
      <template v-if="!args.iconOnly && args.variant !== 'progress'">进入舞台</template>
    </StButton>`,
  }),
}

export const Specimen: Story = {
  name: '按钮规格与交互状态',
  render: () => ({ components: { ButtonSpecimen }, template: '<ButtonSpecimen />' }),
}

export const Outstanding: Story = {
  name: 'Outstanding · 任务行动键',
  args: { variant: 'outstanding', size: '2xl' },
  render: args => ({
    components: { StButton },
    setup: () => ({ args }),
    template: `
      <StButton v-bind="args">
        加入游戏
        <template #caption>MISSION_02</template>
        <template #mark>02</template>
      </StButton>`,
  }),
}

export const Launch: Story = {
  name: '发起游戏 · 大按键',
  args: { variant: 'launch' },
  render: args => ({
    components: { StButton },
    setup: () => ({ args }),
    template: '<StButton v-bind="args">发起游戏</StButton>',
  }),
}

export const SpecialButtons: Story = {
  name: '特殊按键 · 六类交互',
  parameters: { controls: { disable: true } },
  render: () => ({ components: { SpecialButtonSpecimen }, template: '<SpecialButtonSpecimen />' }),
}

export const SurfaceTuning: Story = {
  name: '材质与轮廓调节',
  parameters: { controls: { disable: true } },
  render: () => ({ components: { SurfaceTuningDemo }, template: '<SurfaceTuningDemo />' }),
}

export const SweepAtEdge: Story = {
  name: '贴边按钮扫光',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StButton },
    template: '<div class="w-48 max-w-full"><StButton block hover-sweep :hover-light="false">进入舞台</StButton></div>',
  }),
  play: check_sweep_bounds,
}
