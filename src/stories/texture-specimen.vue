<script setup lang="ts">
import DemoIcon from './demo-icon.vue'
import { computed, ref, shallowRef } from 'vue'
import { st_textures, type StTextureOptions, type StTexturePreset } from '../textures'
import StTextureLayer from '../st-texture-layer.vue'
import { StButton, StHoldButton, StMiniButton } from '../street-tech-button'

const selected = shallowRef<StTexturePreset | File>('twill')
const width = ref(100)
const height = ref(100)
const intensity = ref(18)
const saved = ref(false)
const subscribed = ref(false)
const texture = computed<StTextureOptions>(() => ({
  ...(typeof selected.value === 'string' ? { preset: selected.value } : { src: selected.value }),
  width: width.value + '%',
  height: height.value + '%',
  intensity: intensity.value / 100,
}))

function selectFile(event: Event) {
  const input = event.target as HTMLInputElement
  const image = input.files?.[0]
  if (image)
    selected.value = image
  input.value = ''
}

function reset() {
  width.value = 100
  height.value = 100
  intensity.value = 18
}
</script>

<template>
  <main class="texture-specimen">
    <h1>表面纹理</h1>
    <div class="samples" role="group" aria-label="选择纹理">
      <button
        v-for="(design, key) in st_textures" :key="key" type="button"
        class="sample" :aria-pressed="selected === key" @click="selected = key"
      >
        <span class="sample__swatch st-texture-host" :data-swatch="key">
          <StTextureLayer :texture="{ preset: key, intensity: .62 }" />
        </span>
        <span>{{ design.label }}</span>
      </button>
    </div>
    <div class="workarea">
      <div class="preview">
        <section class="cover st-texture-host" aria-label="页面区域预览">
          <StTextureLayer :texture="texture" />
          <span class="cover__label">频道封面</span>
          <h2>街机放映室</h2>
        </section>
        <div class="keys" role="group" aria-label="按键预览">
          <StButton :texture="texture" :aria-pressed="saved" @click="saved = !saved">
            {{ saved ? '已收藏' : '收藏频道' }}
          </StButton>
          <StButton variant="secondary" :texture="texture" :aria-pressed="subscribed" @click="subscribed = !subscribed">
            {{ subscribed ? '已订阅' : '订阅频道' }}
          </StButton>
          <StMiniButton :texture="texture" label="重置范围和强度" @click="reset">
            <DemoIcon name="rotate-ccw" />
          </StMiniButton>
          <StHoldButton :texture="texture" label="长按收藏频道" @complete="saved = true" />
        </div>
      </div>
      <section class="settings" aria-label="纹理参数">
        <label>
          <span>覆盖宽度 <output>{{ width }}%</output></span>
          <input v-model.number="width" type="range" aria-label="覆盖宽度" min="0" max="100">
        </label>
        <label>
          <span>覆盖高度 <output>{{ height }}%</output></span>
          <input v-model.number="height" type="range" aria-label="覆盖高度" min="0" max="100">
        </label>
        <label>
          <span>纹理强度 <output>{{ intensity }}%</output></span>
          <input v-model.number="intensity" type="range" aria-label="纹理强度" min="0" max="100">
        </label>
        <label class="file">
          <span>{{ typeof selected === 'string' ? '使用自己的纹理图' : selected.name }}</span>
          <input type="file" aria-label="使用自己的纹理图" accept="image/*" @change="selectFile">
        </label>
      </section>
    </div>
  </main>
</template>

<style scoped>
.texture-specimen { max-width: 940px; }
h1 { margin: 0 0 20px; font-size: clamp(24px, 4vw, 38px); line-height: 1.15; font-weight: 850; }
.samples { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 88px), 1fr)); gap: 8px; }
.sample {
  display: grid; gap: 7px; min-width: 0; padding: 4px 4px 7px; cursor: pointer;
  border: 1px solid var(--st-edge); border-radius: var(--st-radius);
  background: var(--st-panel); color: var(--st-muted); font-size: .8rem;
}
.sample[aria-pressed="true"] { border-color: var(--st-accent); color: var(--st-text); }
.sample__swatch { height: 40px; border-radius: max(0px, calc(var(--st-radius) - 4px)); }
.sample__swatch[data-swatch="twill"] { color: #686864; background: #252624; }
.sample__swatch[data-swatch="rib"] { color: #7e6e5f; background: #2b2622; }
.sample__swatch[data-swatch="weave"] { color: #767776; background: #30312f; }
.sample__swatch[data-swatch="perforated"] { color: #141513; background: #555650; }
.sample__swatch[data-swatch="halftone"] { color: #171714; background: #ddd9cb; }
.workarea { margin-top: 18px; display: grid; gap: 16px; align-items: start; }
.preview, .settings { min-width: 0; }
.cover {
  display: flex; flex-direction: column; justify-content: space-between; align-items: start;
  min-height: clamp(144px, 24vw, 210px); padding: clamp(16px, 3vw, 30px); border-radius: var(--st-radius);
  background: var(--st-raised); color: var(--st-text);
}
.cover__label { font-size: .8rem; font-weight: 700; }
.cover h2 { margin: 20px 0 0; font-size: clamp(30px, 5vw, 58px); font-weight: 900; font-style: italic; line-height: 1.15; }
.keys { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding-block: 12px; }
.keys :deep(.st-mini-button) { min-width: 40px; min-height: 40px; }
.keys :deep(.st-hold) { --st-hold-size: 42px; }
.settings { display: grid; gap: 10px; border: 1px solid var(--st-edge); padding: 16px; border-radius: var(--st-radius); }
.settings label { display: grid; font-size: .875rem; }
.settings label > span { display: flex; justify-content: space-between; gap: 8px; }
output { color: var(--st-muted); font-variant-numeric: tabular-nums; }
input[type="range"] { width: 100%; height: 30px; margin: 0; accent-color: var(--st-accent); cursor: pointer; }
.file { position: relative; justify-content: center; align-items: center; min-height: 44px; border: 1px dashed var(--st-line); border-radius: var(--st-radius); }
.file span { padding-inline: 8px; overflow-wrap: anywhere; }
.file input { position: absolute; inset: 0; width: 100%; opacity: 0; cursor: pointer; }
.file:focus-within, .sample:focus-visible { outline: 2px solid var(--st-accent); outline-offset: 2px; }
@media (min-width: 720px) {
  .workarea { grid-template-columns: minmax(0, 1.5fr) minmax(220px, 1fr); }
}
</style>
