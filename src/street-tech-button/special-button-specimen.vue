<script setup lang="ts">
import DemoIcon from '../stories/demo-icon.vue'
import { ref } from 'vue'
import { StSectionHeading } from '../street-tech-layout'
import StButtonBar from './st-button-bar.vue'
import StHoldButton from './st-hold-button.vue'
import StMiniButton from './st-mini-button.vue'
import StButton from './street-tech-button.vue'

const stations = [
  { name: '街机', icon: 'gamepad2' },
  { name: '音乐', icon: 'disc3' },
  { name: '档案', icon: 'book-open' },
]
const station = ref('街机')
const saved_station = ref('')
const message = ref('尚无存档')
function save_station() {
  saved_station.value = station.value
  message.value = `已保存「${station.value}」`
}
function load_station() {
  station.value = saved_station.value
  message.value = `已恢复「${station.value}」`
}

const channel = ref(1)
const charges = ref(0)
const mini_keys = [
  { label: '静音', icon: 'volume-x' },
  { label: '循环', icon: 'repeat' },
  { label: '随机播放', icon: 'shuffle' },
]
const enabled = ref(new Set<string>(['循环']))
const marks = [
  { key: 'bold', label: '加粗', glyph: 'B' },
  { key: 'italic', label: '斜体', glyph: 'I' },
  { key: 'underline', label: '下划线', glyph: 'U' },
] as const
const formats = ref(new Set<string>(['bold']))
function toggle(values: Set<string>, key: string) {
  if (values.has(key))
    values.delete(key)
  else
    values.add(key)
}
const alignment = ref<'left' | 'center' | 'right'>('left')
const alignments = [
  { key: 'left', label: '左对齐', icon: 'align-left' },
  { key: 'center', label: '居中', icon: 'align-center' },
  { key: 'right', label: '右对齐', icon: 'align-right' },
] as const
</script>

<template>
  <div class="special-board">
    <section class="special-board__group">
      <StSectionHeading>上图标 · 频道键</StSectionHeading>
      <div class="key-row">
        <StButton
          v-for="item in stations" :key="item.name" variant="icon-top"
          :aria-pressed="station === item.name" @click="station = item.name"
        >
          <template #leading>
            <DemoIcon :name="item.icon" />
          </template>
          {{ item.name }}
        </StButton>
      </div>
    </section>
    <section class="special-board__group">
      <StSectionHeading>左图标 · 指令键</StSectionHeading>
      <div class="key-row">
        <StButton variant="icon-left" @click="save_station">
          <template #leading>
            <DemoIcon name="save" />
          </template>
          保存频道
        </StButton>
        <StButton variant="icon-left" :disabled="!saved_station" @click="load_station">
          <template #leading>
            <DemoIcon name="rewind" />
          </template>
          恢复频道
        </StButton>
      </div>
      <p class="readout" role="status">
        {{ message }}
      </p>
    </section>
    <section class="special-board__group">
      <StSectionHeading>长按旋钮</StSectionHeading>
      <div class="key-row">
        <StHoldButton variant="knob" label="长按调频" @complete="channel = channel % 9 + 1">
          <template #icon>
            <DemoIcon name="audio-waveform" />
          </template>
        </StHoldButton>
        <div>
          <strong>长按调频</strong>
          <p class="readout" role="status">
            频道 {{ String(channel).padStart(2, '0') }}
          </p>
        </div>
      </div>
    </section>
    <section class="special-board__group">
      <StSectionHeading>长按进度环</StSectionHeading>
      <div class="key-row">
        <StHoldButton variant="ring" label="长按充能" @complete="charges++">
          <template #icon>
            <DemoIcon name="sparkles" />
          </template>
        </StHoldButton>
        <div>
          <strong>长按充能</strong>
          <p class="readout" role="status">
            已充能 {{ charges }} 次
          </p>
        </div>
      </div>
    </section>
    <section class="special-board__group">
      <StSectionHeading>小按键</StSectionHeading>
      <div class="key-row">
        <StMiniButton
          v-for="key in mini_keys" :key="key.label" :label="key.label"
          :aria-pressed="enabled.has(key.label)" @click="toggle(enabled, key.label)"
        >
          <DemoIcon :name="key.icon" />
        </StMiniButton>
        <StMiniButton variant="tag" :aria-pressed="enabled.has('监听')" @click="toggle(enabled, '监听')">
          监听
        </StMiniButton>
      </div>
    </section>
    <section class="special-board__group">
      <StSectionHeading>富文本按键条</StSectionHeading>
      <StButtonBar label="文本格式">
        <StMiniButton
          v-for="mark in marks" :key="mark.key" :label="mark.label"
          :aria-pressed="formats.has(mark.key)" @click="toggle(formats, mark.key)"
        >
          <span :class="mark.key">{{ mark.glyph }}</span>
        </StMiniButton>
        <span role="separator" aria-orientation="vertical" />
        <StMiniButton
          v-for="item in alignments" :key="item.key" :label="item.label"
          :aria-pressed="alignment === item.key" @click="alignment = item.key"
        >
          <DemoIcon :name="item.icon" />
        </StMiniButton>
      </StButtonBar>
      <p class="format-preview" :class="[...formats]" :style="{ textAlign: alignment }">
        频道公告
      </p>
    </section>
  </div>
</template>

<style scoped>
.special-board {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  max-width: 1040px;
}
.special-board__group {
  display: grid;
  min-width: 0;
  align-content: start;
  gap: 12px;
  padding: 16px;
  border-radius: var(--st-radius);
  background: var(--st-panel);
}
.key-row { display: flex; align-items: center; flex-wrap: wrap; gap: 14px; }
.readout { margin: 8px 0 0; color: var(--st-muted); font-size: .8125rem; }
.format-preview {
  margin-top: 12px;
  padding: 8px 10px;
  background: var(--st-bg);
  box-shadow: inset 2px 0 var(--st-line);
}
.bold { font-weight: 800; }
.italic { font-style: italic; }
.underline { text-decoration: underline; }
@media (max-width: 720px) {
  .special-board { grid-template-columns: minmax(0, 1fr); }
}
</style>
