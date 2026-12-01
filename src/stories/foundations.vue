<script setup lang="ts">
import StTheme from '../st-theme.vue'
import { StButton } from '../street-tech-button'
import { StSectionHeading } from '../street-tech-layout'

const swatches = [
  { name: '强调', token: '--st-accent' },
  { name: '次级强调', token: '--st-accent-muted' },
  { name: '底色', token: '--st-bg' },
  { name: '面板', token: '--st-panel' },
  { name: '浮起表面', token: '--st-raised' },
  { name: '结构线', token: '--st-line' },
  { name: '文字', token: '--st-text' },
  { name: '辅助文字', token: '--st-muted' },
]
</script>

<template>
  <main class="guide">
    <header>
      <h1>Street-Tech</h1>
      <p>都市街头科技风组件库</p>
    </header>
    <section>
      <StSectionHeading>颜色配对</StSectionHeading>
      <ul class="palette">
        <li v-for="swatch in swatches" :key="swatch.token">
          <i :style="{ backgroundColor: `var(${swatch.token})` }" />
          <strong>{{ swatch.name }}</strong>
          <code>{{ swatch.token }}</code>
        </li>
      </ul>
    </section>
    <section>
      <StSectionHeading>表面与操作层级</StSectionHeading>
      <div class="presets">
        <StTheme v-for="preset in (['project', 'acid'] as const)" :key="preset" :preset="preset" class="preset-example">
          <StSectionHeading as="h3">{{ preset === 'project' ? '项目薄荷绿' : '荧光黄绿' }}</StSectionHeading>
          <p>石墨色按键承载常规操作，实心强调色标识优先操作和选中项。</p>
          <div class="actions">
            <StButton>加入频道</StButton><StButton variant="secondary">
              查看详情
            </StButton>
          </div>
        </StTheme>
      </div>
    </section>
    <section>
      <StSectionHeading>轮廓与反馈</StSectionHeading>
      <dl>
        <dt>圆角</dt><dd>通过 --st-radius 调节主题或单个控件的圆角，默认 12px。分组容器与内部按键使用相配的弧度。</dd>
        <dt>纹理</dt><dd>常态表面使用柔和顶光。网点和斜纹可在需要强调的大尺寸键面上分别开启。</dd>
        <dt>悬停</dt><dd>鼠标经过时显示漫反光；开启 hover-sweep 后可预览单次扫光。</dd>
        <dt>焦点</dt><dd>Tab 键移入控件时，强调色外环标记焦点。按压反馈遵循系统的减少动态效果设置。</dd>
      </dl>
    </section>
  </main>
</template>

<style scoped>
.guide { display: grid; gap: 32px; max-width: 1100px; }
h1 { font-size: clamp(2.5rem, 7vw, 5rem); font-weight: 900; font-style: italic; line-height: 1.05; }
header p { color: var(--st-accent); font-weight: 700; margin-top: 8px; }
.palette { display: grid; grid-template-columns: repeat(auto-fit, minmax(125px, 1fr)); gap: 10px; margin-top: 14px; }
.palette li { display: grid; gap: 3px; }
.palette i { height: 50px; border-radius: var(--st-radius); border: 1px solid var(--st-line); }
.palette code, dd, .presets p { color: var(--st-muted); font-size: 0.875rem; }
.palette code { font-size: 0.75rem; }
.presets { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 16px; margin-top: 14px; }
.preset-example { display: grid; gap: 12px; padding: 16px; border-radius: var(--st-radius); background: var(--st-panel); }
.actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 16px; }
dl { display: grid; grid-template-columns: auto 1fr; gap: 12px 20px; margin-top: 16px; }
dt { font-weight: 700; }
</style>
