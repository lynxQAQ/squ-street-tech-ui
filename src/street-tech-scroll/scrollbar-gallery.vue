<script setup lang="ts">
import { st_scroll_variants, StScroll } from './index'

defineProps<{ fade: boolean, fadeSize: number }>()

const entries = [
  ['动力芯片', 'A-12', '在库', '冷藏室'],
  ['信号模组', 'B-06', '待检', '校准台'],
  ['维修齿轮', 'A-24', '在库', '维修间'],
  ['密封环', 'C-08', '已领', '南岸舞台'],
  ['芯片底座', 'A-15', '在库', '零件架'],
  ['监听耳机', 'C-14', '待检', '录音室'],
  ['通讯终端', 'B-09', '已领', '联络处'],
  ['指向天线', 'B-20', '在库', '中继站'],
]
</script>

<template>
  <div class="rails">
    <figure v-for="variant in st_scroll_variants" :key="variant">
      <figcaption>{{ variant }}</figcaption>
      <StScroll
        class="h-[112px]" orientation="both" :variant="variant" :fade="fade" :fade-size="fadeSize"
        :label="`${variant} 入库记录`"
      >
        <table>
          <thead>
            <tr>
              <th v-for="heading in ['物资', '货架', '状态', '位置']" :key="heading" scope="col">
                {{ heading }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="entry in entries" :key="entry[0]">
              <td v-for="(value, index) in entry" :key="index">
                {{ value }}
              </td>
            </tr>
          </tbody>
        </table>
      </StScroll>
    </figure>
  </div>
</template>

<style scoped>
.rails {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 190px), 1fr));
  gap: 12px;
  max-width: 960px;
}
figure {
  min-width: 0;
  margin: 0;
  padding: 12px;
  background: var(--st-panel);
  box-shadow: inset 0 1px var(--st-line);
}
figcaption {
  margin-bottom: 8px;
  font: 700 .875rem/1.4 ui-monospace, monospace;
  color: var(--st-text);
}
table {
  width: 25rem;
  border-collapse: collapse;
  white-space: nowrap;
  text-align: start;
  color: var(--st-muted);
  font-size: .8125rem;
}
th, td { padding: 4px 6px; text-align: inherit; }
th { box-shadow: inset 0 -1px var(--st-line); color: var(--st-text); }
</style>
