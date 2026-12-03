import type { Preview } from '@storybook/vue3-vite'
import { setup } from '@storybook/vue3-vite'
import DemoIcon from '../src/stories/demo-icon.vue'
import '../src/styles/utilities.css'
import '../src/theme.css'

setup(app => app.component('DemoIcon', DemoIcon))

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    options: {
      storySort: {
        order: ['基础', ['组件总览', '设计变量', '表面纹理', '分隔线'], '操作与表单', '导航', '容器与媒体', '浮层与反馈', '组合场景'],
      },
    },
  },
}

export default preview
