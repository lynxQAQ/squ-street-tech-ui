<script setup lang="ts">
import DemoIcon from '../stories/demo-icon.vue'
import type { StSurfaceOptions } from '../shared/surface-options'
import { computed, reactive, ref } from 'vue'
import { surface_defaults } from '../shared/surface-options'
import { StCheckbox } from '../street-tech-check'
import { StSectionHeading } from '../street-tech-layout'
import { StListRow } from '../street-tech-sidebar'
import { StSlider } from '../street-tech-slider'
import StButton from './street-tech-button.vue'

const radius = ref([12])
const depth = ref([0])
const points = ref([0])
const seed = ref([0])
const effects = reactive<StSurfaceOptions>({ ...surface_defaults })
const active = ref(0)
const contour = computed(() => depth.value[0] ? ({
  intensity: (depth.value[0] ?? 0) / 100,
  points: points.value[0] ?? 0,
  seed: seed.value[0] ?? 0,
}) : undefined)
</script>

<template>
  <section class="tuning">
    <StSectionHeading>材质与轮廓调节</StSectionHeading>
    <div class="tuning__grid">
      <div class="tuning__preview" :style="{ '--st-radius': radius[0] + 'px' }">
        <div class="tuning__buttons">
          <StButton v-bind="effects" size="2xl" :contour="contour">
            进入舞台
          </StButton>
          <StButton v-bind="effects" size="compact" variant="secondary" :contour="contour">
            编辑频道
          </StButton>
          <StButton v-bind="effects" variant="secondary" icon-only aria-label="设置">
            <DemoIcon name="settings" />
          </StButton>
        </div>
        <StListRow
          v-for="(name, index) in ['午夜放映室', '天台合奏']" :key="name"
          :title="name" :description="contour ? `轮廓种子 ${contour.seed + index}` : `圆角 ${radius[0]}px`"
          :contour="contour && { ...contour, seed: contour.seed + index }"
          v-bind="effects" interactive :active="active === index" @click="active = index"
        />
      </div>
      <div class="tuning__controls">
        <div>
          <span>圆角 <output>{{ radius[0] }}px</output></span>
          <StSlider v-model="radius" label="圆角" :max="28" />
        </div>
        <div>
          <span>不规则强度 <output>{{ depth[0] }}%</output></span>
          <StSlider v-model="depth" label="不规则强度" :min="0" :max="100" />
        </div>
        <div>
          <span>边缘缺口 <output>{{ points[0] }}</output></span>
          <StSlider v-model="points" label="边缘缺口" :min="0" :max="6" />
        </div>
        <div>
          <span>轮廓种子 <output>{{ seed[0] }}</output></span>
          <StSlider v-model="seed" label="轮廓种子" :min="0" :max="32" />
        </div>
        <label>
          <StCheckbox :model-value="effects.showDots" @update:model-value="effects.showDots = $event === true" />
          网点底纹
        </label>
        <label>
          <StCheckbox :model-value="effects.showStripes" @update:model-value="effects.showStripes = $event === true" />
          斜线底纹
        </label>
        <label>
          <StCheckbox :model-value="effects.hoverSweep" @update:model-value="effects.hoverSweep = $event === true" />
          悬停扫光
        </label>
        <label>
          <StCheckbox :model-value="effects.hoverLight" @update:model-value="effects.hoverLight = $event === true" />
          悬停漫反光
        </label>
      </div>
    </div>
  </section>
</template>

<style scoped>
.tuning {
  display: grid;
  gap: 16px;
  max-width: 850px;
  padding: 16px;
  border-radius: var(--st-radius);
  background: var(--st-panel);
}
.tuning__grid { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); gap: 28px; }
.tuning__preview { display: grid; gap: 6px; align-content: center; }
.tuning__buttons { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin-bottom: 15px; }
.tuning__controls { display: grid; gap: 12px; }
.tuning__controls span { display: flex; justify-content: space-between; gap: 12px; font-size: .875rem; }
.tuning__controls output { color: var(--st-accent); font-variant-numeric: tabular-nums; }
.tuning__controls label { display: flex; align-items: center; gap: 8px; }
@media (max-width: 650px) { .tuning__grid { grid-template-columns: 1fr; } }
</style>
