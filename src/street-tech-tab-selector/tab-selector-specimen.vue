<script setup lang="ts">
import { demoImage } from '../stories/demo-images'
import DemoIcon from '../stories/demo-icon.vue'
import type { StTabOption, StTabSelectorVariant } from './index'
import { useMediaQuery } from '@vueuse/core'
import { reactive } from 'vue'
import { StSectionHeading } from '../street-tech-layout'
import { StTabSelector } from './index'

interface Sample {
  variant: StTabSelectorVariant
  title: string
  options: StTabOption[]
  selected: string
  icons?: Record<string, string>
}

const narrow_preview = useMediaQuery('(max-width: 440px)')

function sample(
  variant: StTabSelectorVariant,
  title: string,
  labels: string[],
  selected: string,
  icons?: Record<string, string>,
): Sample {
  return { variant, title, options: labels.map(label => ({ value: label, label })), selected, icons }
}

const groups = reactive<{ title: string, samples: Sample[] }[]>([
  {
    title: '核心变式',
    samples: [
      sample('edge-frame', '圆角描边', ['游戏', '角色', '仓库'], '游戏', {
        游戏: 'gamepad2',
        角色: 'circle-user',
        仓库: 'folder',
      }),
      sample('segment-pill', '分段胶囊', ['首页', '活动', '任务', '商店'], '活动'),
      sample('neon-block', '霓虹块面', ['战斗', '养成', '编队'], '战斗'),
      sample('slash-tab', '斜切页签', ['剧情', '挑战', '多人'], '剧情'),
      sample('underline-bar', '下划线', ['概览', '数据', '成就', '设置'], '数据'),
      sample('rail-tab', '轨道指示', ['世界', '势力', '地图', '情报'], '势力'),
    ],
  },
  {
    title: '扩展变式',
    samples: [
      sample('chip-switch', '标签切换', ['全部', '近战', '远程', '辅助'], '全部'),
      sample('card-tab', '图标卡片', ['强化', '改造', '突破'], '强化', {
        强化: 'zap',
        改造: 'target',
        突破: 'box',
      }),
      sample('bracket-tab', '括号标记', ['任务', '日常', '周常', '活动'], '任务'),
      sample('step-switch', '步骤选择', ['准备', '配置', '确认'], '准备'),
      sample('side-nav', '侧边导航', ['总览', '成员', '档案', '设置'], '总览', {
        总览: 'layout-grid',
        成员: 'circle-user',
        档案: 'book-open',
        设置: 'settings',
      }),
      sample('side-menu', '侧边菜单', ['小天地', '交易坊', '实验室'], '小天地', {
        小天地: 'orbit',
        交易坊: 'shopping-bag',
        实验室: 'flask-conical',
      }),
      sample('icon-segment', '图标分段', ['玩法', '资源', '社交', '排行'], '玩法', {
        玩法: 'gamepad2',
        资源: 'box',
        社交: 'users',
        排行: 'crown',
      }),
      {
        variant: 'badge-tab',
        title: '徽标页签',
        selected: '推荐',
        options: [
          { value: '推荐', label: '推荐', badge: 'NEW' },
          { value: '邮件', label: '邮件', badge: '99+' },
          { value: '公告', label: '公告' },
          { value: '更新', label: '更新' },
        ],
      },
      sample('ghost-segment', '幽灵分段', ['全部', '已完成', '进行中', '未开始'], '进行中'),
      {
        variant: 'paged-strip',
        title: '嵌入式翻页栏',
        selected: 'jojo',
        options: ['jojo', 'disco', 'drawing', 'notion', 'pixel', 'cute'].map((style, index) => ({
          value: style,
          label: ['漫画', '油画', '素描', '线稿', '像素', '卡通'][index]!,
          imageSrc: demoImage(`profile-vyn-${style}-1`, 'avatar'),
        })),
      },
      sample('inset-segment', '贴边分段页签', ['1', '2', '3', '4'], '1'),
      {
        variant: 'route-strip',
        title: '斜切频道切换栏',
        selected: 'table',
        options: [
          { value: 'table', label: '桌台', iconClass: 'users', hideLabel: true },
          { value: 'spark', label: '火花', iconClass: 'sparkles', hideLabel: true },
          { value: 'archive', label: '档案', iconClass: 'id-card', hideLabel: true },
        ],
      },
      sample('section-card', '编号卡片页签', ['概览', '报名', '讨论'], '概览', {
        概览: 'info',
        报名: 'users',
        讨论: 'message-circle',
      }),
    ],
  },
])
</script>

<template>
  <div class="specimen">
    <section v-for="group in groups" :key="group.title">
      <StSectionHeading>{{ group.title }}</StSectionHeading>
      <div class="specimen__grid">
        <article v-for="item in group.samples" :key="item.variant" class="specimen__cell">
          <h3>
            {{ item.title }}
            <code>{{ item.variant }}</code>
          </h3>
          <StTabSelector
            v-model="item.selected"
            :label="item.title"
            :variant="item.variant"
            :size="narrow_preview ? 'sm' : 'md'"
            :options="item.options"
          >
            <template v-if="item.icons || item.options.some(option => option.iconClass)" #icon="{ option }">
              <DemoIcon :name="item.icons?.[option.value] ?? option.iconClass" />
            </template>
          </StTabSelector>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.specimen {
  display: grid;
  max-width: 1440px;
  gap: 32px;
}
.specimen__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 375px), 1fr));
  margin-top: 14px;
  border-block-start: 1px solid var(--st-line-bright);
  border-inline-start: 1px solid var(--st-line);
  background: linear-gradient(125deg, var(--st-panel), var(--st-bg));
}
.specimen__cell {
  display: grid;
  align-content: start;
  min-width: 0;
  gap: 20px;
  padding: clamp(14px, 2vw, 24px);
  border-block-end: 1px solid var(--st-line);
  border-inline-end: 1px solid var(--st-line);
}
.specimen__cell h3 {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 4px 10px;
  font-weight: 700;
}
.specimen__cell code {
  color: var(--st-muted);
  font-size: 0.75rem;
  font-weight: 400;
}
</style>
