import type { Meta, StoryObj } from '@storybook/vue3-vite'
import TextureSpecimen from './texture-specimen.vue'
import { streetTechStory } from './theme-decorator'

const meta = {
  id: 'mobile-textures',
  title: '基础/表面纹理',
  component: TextureSpecimen,
  decorators: [streetTechStory],
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof TextureSpecimen>

export default meta
export const Samples: StoryObj<typeof meta> = { name: '纹理试样' }
