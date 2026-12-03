import { demoImage } from '../stories/demo-images'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { streetTechStoryWithPreset } from '../stories/theme-decorator'
import ImgBoxSpecimen from './img-box-specimen.vue'
import { st_img_box_variants, StImgBox } from './index'

const meta = {
  id: 'mobile-st-img-box',
  title: '容器与媒体/图框与相册',
  component: StImgBox,
  decorators: [streetTechStoryWithPreset('acid')],
  args: {
    variant: 'illustration',
    src: demoImage('lulu-scene-1', 'scene'),
    alt: 'Lulu 场景插画',
    items: [1, 2, 3, 4, 5].map(n => ({
      src: demoImage(`lulu-scene-${n}`, 'scene'),
      alt: `Lulu 场景 ${n}`,
    })),
  },
  argTypes: { variant: { type: 'string', control: 'select', options: st_img_box_variants } },
  tags: ['autodocs'],
} satisfies Meta<typeof StImgBox>

export default meta
type Story = StoryObj<typeof meta>

export const Frames: Story = {
  name: '图框与镜面',
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
  render: () => ({ components: { ImgBoxSpecimen }, template: '<ImgBoxSpecimen />' }),
}

export const Playground: Story = {}
