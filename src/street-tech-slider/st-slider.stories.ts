import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { useArgs } from 'storybook/preview-api'
import { ref } from 'vue'
import { streetTechStory } from '../stories/theme-decorator'
import HudSliderSpecimen from './hud-slider-specimen.vue'
import { StSlider } from './index'

const meta = {
  id: 'mobile-st-slider',
  title: '操作与表单/滑块',
  component: StSlider,
  decorators: [streetTechStory],
  tags: ['autodocs'],
  args: { label: '音量', step: 5, min: 0, max: 100, disabled: false },
} satisfies Meta<typeof StSlider>

export default meta
type Story = StoryObj<typeof meta>

export const Volume: Story = {
  render: args => ({
    components: { StSlider },
    setup() { return { args, value: ref([60]) } },
    template: `
      <div class="grid max-w-sm gap-[10px]">
        <div class="flex justify-between"><span>{{ args.label }}</span><output class="font-mono">{{ value[0] }}%</output></div>
        <StSlider v-model="value" v-bind="args" />
      </div>`,
  }),
}

export const Range: Story = {
  args: { label: ['最低音量', '最高音量'] },
  render: args => ({
    components: { StSlider },
    setup() { return { args, range: ref([20, 80]) } },
    template: `
      <div class="grid max-w-sm gap-[10px]">
        <div class="flex justify-between"><span>音量区间</span><output class="font-mono">{{ range.join(' – ') }}%</output></div>
        <StSlider v-model="range" v-bind="args" :min-steps-between-thumbs="1" />
      </div>`,
  }),
}

export const ProgressMeters: Story = {
  name: 'HUD 进度器',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  render: () => ({
    components: { HudSliderSpecimen },
    template: '<HudSliderSpecimen />',
  }),
}

const render_interactive: NonNullable<Story['render']> = (args) => {
  const [, update_args] = useArgs()
  return {
    components: { StSlider },
    setup: () => ({ args, update: (value: number[]) => update_args({ modelValue: value }) }),
    template: `<StSlider :class="args.variant === 'stripe-rail' ? 'max-w-40' : 'max-w-xl'"
      v-bind="args" @update:model-value="update" />`,
  }
}

export const StripeRail: Story = {
  name: '紧凑斜纹细轨',
  args: { variant: 'stripe-rail', label: '能量', modelValue: [70], step: 1 },
  render: render_interactive,
}

export const HudPlayground: Story = {
  name: 'HUD 参数调节',
  args: {
    variant: 'charge-bar',
    label: '能量储备',
    modelValue: [65],
    step: 5,
  },
  argTypes: {
    variant: {
      type: 'string',
      control: 'inline-radio',
      options: ['charge-bar', 'charge-frame', 'ability-slots', 'charge-dial'],
    },
    modelValue: { control: 'object' },
  },
  render: render_interactive,
}

export const ChargeFrame: Story = {
  name: '圆角双轨充能条',
  args: { variant: 'charge-frame', label: '推进器充能', modelValue: [80], step: 1, orientation: 'horizontal', dir: 'ltr', inverted: false },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    dir: { control: 'inline-radio', options: ['ltr', 'rtl'] },
    inverted: { control: 'boolean' },
  },
  render: render_interactive,
}
