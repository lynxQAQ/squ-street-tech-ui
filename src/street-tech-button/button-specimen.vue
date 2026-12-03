<script setup lang="ts">
import DemoIcon from '../stories/demo-icon.vue'
import { ref } from 'vue'
import StButton from './street-tech-button.vue'

const selected = ref(false)
const size_samples = [
  ['xs', 24],
  ['sm', 32],
  ['compact', 36],
  ['md', 40],
  ['lg', 48],
  ['xl', 56],
  ['2xl', 60],
] as const
const icon_buttons = [
  { label: '添加', icon: 'plus' },
  { label: '设置', icon: 'settings' },
  { label: '向右', icon: 'chevron-right' },
  { label: '暂停', icon: 'pause' },
]
</script>

<template>
  <div class="specimen">
    <section>
      <h3>操作层级</h3>
      <div>
        <StButton>
          <template #leading>
            <DemoIcon name="sparkles" />
          </template>
          进入舞台
        </StButton>
        <StButton variant="secondary">
          编辑
        </StButton>
        <StButton variant="outline">
          预览
        </StButton>
        <StButton variant="ghost">
          取消
        </StButton>
        <StButton variant="link">
          查看详情
        </StButton>
        <StButton variant="pure">
          返回
        </StButton>
        <StButton variant="graffiti">
          主持人
        </StButton>
        <StButton variant="outstanding">
          加入游戏
        </StButton>
      </div>
    </section>
    <section>
      <h3>语义色</h3>
      <div>
        <StButton tone="danger">
          删除草稿
        </StButton>
        <StButton tone="warning">
          检查配置
        </StButton>
        <StButton tone="success">
          确认加入
        </StButton>
      </div>
    </section>
    <section>
      <h3>高度</h3>
      <div>
        <StButton v-for="[size, height] in size_samples" :key="size" :size="size">
          {{ height }} px
        </StButton>
      </div>
    </section>
    <section>
      <h3>内容结构</h3>
      <div>
        <StButton>
          <template #leading>
            <DemoIcon name="plus" />
          </template>
          创建频道
        </StButton>
        <StButton variant="secondary">
          下一步
          <template #trailing>
            <DemoIcon name="chevron-right" />
          </template>
        </StButton>
        <StButton variant="outline" icon-only aria-label="搜索">
          <DemoIcon name="search" />
        </StButton>
        <StButton block>
          提交申请
        </StButton>
      </div>
    </section>
    <section>
      <h3>圆形图标键</h3>
      <div>
        <StButton
          v-for="item in icon_buttons" :key="item.icon" icon-only variant="secondary"
          :aria-label="item.label" :title="item.label"
        >
          <DemoIcon :name="item.icon" />
        </StButton>
      </div>
    </section>
    <section>
      <h3>交互状态</h3>
      <p>悬停或按住第一个按钮查看反馈，使用 Tab 键查看焦点。</p>
      <div>
        <StButton>开始体验</StButton>
        <StButton :aria-pressed="selected" :variant="selected ? 'primary' : 'outline'" @click="selected = !selected">
          {{ selected ? '已收藏' : '收藏' }}
        </StButton>
        <StButton disabled>
          不可用
        </StButton>
        <StButton loading>
          载入舞台
        </StButton>
      </div>
    </section>
  </div>
</template>

<style scoped>
.specimen {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 350px), 1fr));
  gap: 28px 36px;
  max-width: 1080px;
  padding: clamp(16px, 3vw, 32px);
  background: radial-gradient(ellipse at top left, var(--st-raised), transparent 70%), var(--st-panel);
}
h3 { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; font-weight: 700; }
h3::before {
  content: '';
  width: 8px;
  height: 12px;
  transform: skewX(-24deg);
  border-inline: 3px solid var(--st-accent);
}
section > div { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; }
p { margin-bottom: 10px; color: var(--st-muted); font-size: 0.875rem; }
</style>
