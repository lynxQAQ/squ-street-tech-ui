<script setup lang="ts">
import DemoIcon from '../stories/demo-icon.vue'
import type { StScrollVariant } from './index'
import { ref } from 'vue'
import { StSectionHeading } from '../street-tech-layout'
import { StNavGroup, StNavItem } from '../street-tech-sidebar'
import { StScroll } from './index'

withDefaults(defineProps<{ variant?: StScrollVariant, fade?: boolean, fadeSize?: number }>(), {
  fade: true,
})

const scenes = [
  { key: 'channels', title: '城市频道' },
  { key: 'notices', title: '公告动态' },
  { key: 'stock', title: '物资仓库' },
  { key: 'categories', title: '道具分类' },
  { key: 'records', title: '入库记录' },
  { key: 'guide', title: '入库说明' },
] as const

const channels = ['综合讨论', '任务组队', '装备交流', '战术分享', '新手提问', '城区见闻', '二手市场', '活动日历']
const categories = ['全部道具', '消耗品', '装备', '材料', '任务物品', '蓝图', '收藏品', '维修工具']
const selected_channel = ref(channels[0])
const selected_category = ref(categories[0])
const notices = ['版本更新预告', '活动开启通知', '平衡性调整', '服务器维护', '补给发放说明', '街区任务轮换', '仓库扩容', '市集开放登记']
const stock = [
  ['动力芯片', 'zap'],
  ['维修齿轮', 'settings'],
  ['寻路罗盘', 'compass'],
  ['工具箱', 'box'],
  ['设备手册', 'book-open'],
  ['任务档案', 'folder'],
  ['校准模组', 'target'],
  ['联络终端', 'gamepad2'],
  ['评级徽记', 'crown'],
] as const
const guide = [
  ['收货登记', '清点运输箱内的物资，在入库记录中核对名称、数量和交接人。'],
  ['质量检查', '逐件检查封签与外壳，受损部件送至维修台，并保留原批次编号。'],
  ['分类上架', '将已验收物资存放到对应货架。动力芯片与维修用品需要分箱保管。'],
  ['领用记录', '领取任务装备前填写去向。任务结束后复核余量，将剩余物资归还原位。'],
]
</script>

<template>
  <div class="scroll-gallery">
    <section v-for="scene in scenes" :key="scene.key" class="scroll-gallery__sample">
      <StSectionHeading>{{ scene.title }}</StSectionHeading>
      <StScroll
        class="h-[160px]" :label="scene.title" :variant="variant"
        :fade="fade" :fade-size="fadeSize"
      >
        <StNavGroup v-if="scene.key === 'channels'">
          <StNavItem
            v-for="channel in channels" :key="channel" compact
            :active="selected_channel === channel" @click="selected_channel = channel"
          >
            <template #leading>
              <DemoIcon name="layout-grid" />
            </template>
            {{ channel }}
          </StNavItem>
        </StNavGroup>
        <ul v-else-if="scene.key === 'notices'" class="sample-notices">
          <li v-for="(notice, index) in notices" :key="notice">
            {{ notice }} <time :datetime="`2026-11-${20 - index}`">11/{{ 20 - index }}</time>
          </li>
        </ul>
        <ul v-else-if="scene.key === 'stock'" class="sample-stock">
          <li v-for="[name, icon] in stock" :key="name">
            <DemoIcon :name="icon" />{{ name }}
          </li>
        </ul>
        <StNavGroup v-else-if="scene.key === 'categories'">
          <StNavItem
            v-for="category in categories" :key="category" compact variant="accent-bar"
            :active="selected_category === category" @click="selected_category = category"
          >
            <template #leading>
              <DemoIcon name="box" />
            </template>
            {{ category }}
          </StNavItem>
        </StNavGroup>
        <table v-else-if="scene.key === 'records'" class="sample-records">
          <thead>
            <tr>
              <th v-for="heading in ['编号', '名称', '状态']" :key="heading" scope="col">
                {{ heading }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="([name], index) in stock" :key="name">
              <td>{{ String(index + 1).padStart(3, '0') }}</td>
              <td>{{ name }}</td>
              <td>{{ index % 3 === 1 ? '待检' : '在库' }}</td>
            </tr>
          </tbody>
        </table>
        <dl v-else class="sample-guide">
          <div v-for="[heading, body] in guide" :key="heading">
            <dt>{{ heading }}</dt>
            <dd>{{ body }}</dd>
          </div>
        </dl>
      </StScroll>
    </section>
  </div>
</template>

<style scoped>
.scroll-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr));
  gap: 16px;
  max-width: 1080px;
  font-size: .875rem;
}
.scroll-gallery__sample {
  display: grid;
  min-width: 0;
  gap: 12px;
  padding: 16px;
  border-radius: var(--st-radius);
  background: var(--st-panel);
}
.sample-notices, .sample-stock, .sample-guide { margin: 0; padding: 0; list-style: none; }
.sample-notices li {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding: 7px 3px;
  border-bottom: 1px solid var(--st-line);
}
.sample-notices time, .sample-records td:first-child {
  font-variant-numeric: tabular-nums;
  color: var(--st-muted);
}
.sample-stock { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.sample-stock li {
  display: grid;
  justify-items: center;
  gap: 5px;
  padding: 10px 2px;
  background: linear-gradient(140deg, var(--st-raised), var(--st-panel));
  box-shadow: inset 0 0 0 1px var(--st-line);
  font-size: .75rem;
}
.sample-stock i { color: var(--st-muted); font-size: 1.25rem; }
.sample-records { width: 100%; border-collapse: collapse; text-align: start; }
.sample-records th, .sample-records td { padding: 5px 3px; border-bottom: 1px solid var(--st-line); text-align: inherit; }
.sample-records th { color: var(--st-muted); font-weight: 400; }
.sample-guide { display: grid; gap: 12px; line-height: 1.75; }
.sample-guide dt { font-weight: 700; }
.sample-guide dd { margin: 2px 0 0; color: var(--st-muted); }
</style>
