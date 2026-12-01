<script setup lang="ts">
import DemoIcon from '../stories/demo-icon.vue'
import type { StOptionVariant } from './types'
import StOption from './st-option.vue'
import { st_option_variants } from './types'

const labels: Record<StOptionVariant, string> = {
  'accent-bar': '侧边标记',
  'ink-underline': '墨迹下划线',
  'diagonal-block': '斜切色块',
  'graffiti-stamp': '星芒印章',
  'text-emphasis': '文字强调',
  'dot-texture': '渐隐网点',
  'tag-pill': '胶囊标签',
  'glass-soft': '柔光底色',
}
const states = ['默认', '悬停', '选中'] as const
</script>

<template>
  <div class="samples common-used-scrollbar">
    <table>
      <caption>选项状态</caption>
      <thead>
        <tr>
          <th scope="col">
            样式
          </th>
          <th v-for="state in states" :key="state" scope="col">
            {{ state }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="variant in st_option_variants" :key="variant">
          <th scope="row">
            <strong>{{ labels[variant] }}</strong>
            <code>{{ variant }}</code>
          </th>
          <td v-for="state in states" :key="state">
            <StOption
              as-child :variant="variant" :selected="state === '选中'" :highlighted="state === '悬停'"
            >
              <span class="sample-option">
                <DemoIcon name="book-open" />
                街角电台
              </span>
            </StOption>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.samples { max-width: 960px; overflow-x: auto; }
.sample-option {
  display: flex; align-items: center; gap: 10px; min-height: 36px;
  padding-inline: 12px var(--option-end-padding, 12px); font-size: .875rem;
}
table { width: 100%; min-width: 620px; border-collapse: collapse; color: var(--st-text); }
caption { text-align: start; font-size: 1.4rem; font-weight: 700; margin-block-end: 16px; }
th, td { text-align: start; padding: 10px 8px; border-bottom: 1px solid var(--st-line); }
thead th { font-size: .8rem; color: var(--st-muted); font-weight: 500; }
th:first-child { padding-inline-start: 0; }
tbody th { width: 20%; }
td { width: 26%; }
strong, code { display: block; }
code { margin-top: 2px; font-size: .72rem; font-weight: 400; color: var(--st-muted); }
</style>
