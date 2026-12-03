<script setup lang="ts">
import { demoImage } from './demo-images'
import DemoIcon from './demo-icon.vue'
import { computed, ref } from 'vue'
import type { StThemePreset } from '../shared/theme'
import StTheme from '../st-theme.vue'
import { StButton, StMiniButton } from '../street-tech-button'
import { StCheckbox } from '../street-tech-check'
import { StDialog } from '../street-tech-dialog'
import { StImgBox } from '../street-tech-img-box'
import { StInput } from '../street-tech-input'
import { StSectionHeading } from '../street-tech-layout'
import { StSegmentedControl } from '../street-tech-sidebar'
import { StSlider } from '../street-tech-slider'
import { StToast, StToastRegion } from '../street-tech-toast'

defineProps<{ radius: number, preset: StThemePreset, light: boolean }>()

const scenes = [
  { value: 'arches', label: '遗迹拱门', src: 'lulu-scene-4.jpg', alt: '弧形遗迹环绕紫色光池' },
  { value: 'passage', label: '石廊', src: 'lulu-scene-1.jpg', alt: '石廊尽头的高塔透出紫光' },
  { value: 'courtyard', label: '中庭', src: 'lulu-scene-2.jpg', alt: '一道紫色光柱照亮空旷的中庭' },
] as const
const selected = ref<string>(scenes[0].value)
const scene = computed(() => scenes.find(item => item.value === selected.value) ?? scenes[0])
const brightness = ref([100])
const showCaption = ref(true)
const notes = ref<Record<string, string>>({})
const draft = ref('')
const editing = ref(false)
const notice = ref('')
const noticeId = ref(0)

function notify(text: string) {
  notice.value = text
  noticeId.value++
}

function edit(open: boolean) {
  if (open)
    draft.value = notes.value[selected.value] ?? ''
  editing.value = open
}

function save() {
  notes.value[selected.value] = draft.value.trim()
  showCaption.value = true
  editing.value = false
  notify('影像标注已保存')
}

function reset() {
  brightness.value = [100]
  showCaption.value = true
  notify('显示设置已重置')
}
</script>

<template>
  <div :class="light ? 'light' : 'dark'">
    <StTheme class="overview" :preset="preset" :style="{ '--st-radius': radius + 'px' }">
      <main>
        <header><h1>移动端组件总览</h1></header>
        <div class="overview__grid">
          <section class="overview__gallery" aria-label="勘察影像">
            <StImgBox
              class="overview__scene" variant="hero"
              :style="{ '--scene-brightness': brightness[0] + '%' }"
               :src="demoImage(scene.src)" :alt="scene.alt"
              :caption="showCaption ? notes[scene.value] || scene.label : undefined"
            />
            <StSegmentedControl v-model="selected" aria-label="切换勘察影像" :options="scenes" />
          </section>
          <section class="overview__display-settings">
            <StSectionHeading>影像设置</StSectionHeading>
            <div class="overview__settings">
              <StSlider v-model="brightness" variant="charge-bar" label="影像亮度" :min="25" :max="150" />
              <label for="overview-caption" class="overview__check"><StCheckbox id="overview-caption" v-model="showCaption" />显示标注</label>
            </div>
            <div class="overview__tools">
              <StMiniButton label="重置显示设置" @click="reset">
                <DemoIcon name="rotate-ccw" />
              </StMiniButton>
              <StDialog
                :open="editing" title="编辑标注" :description="scene.label" cancel-label="取消" confirm-label="保存标注"
                @update:open="edit" @confirm="save"
              >
                <template #trigger><StButton variant="secondary">编辑标注</StButton></template>
                <StInput v-model="draft" aria-label="影像标注" :placeholder="scene.label" @keydown.enter="save" />
              </StDialog>
            </div>
          </section>
        </div>
        <nav aria-label="组合场景">
          <span class="overview__label">组合场景</span>
          <a href="./?path=/story/mobile-mission-comms--rendezvous" target="_top">任务通讯 ↗</a>
          <a href="./?path=/story/mobile-workbench--workbench-preview" target="_top">频道工作台 ↗</a>
        </nav>
        <StToastRegion position="inline">
          <StToast v-if="notice" :key="noticeId" :title="notice" variant="success" />
        </StToastRegion>
      </main>
    </StTheme>
  </div>
</template>

<style scoped>
.overview { min-height: 100vh; background: var(--st-bg); padding: clamp(16px, 4vw, 48px); }
main { max-width: 920px; margin-inline: auto; }
h1 { margin: 0 0 20px; font-size: clamp(24px, 4vw, 38px); line-height: 1.15; font-weight: 850; }
.overview__grid { display: grid; align-items: start; gap: 18px; }
.overview__gallery, .overview__display-settings, .overview__settings { display: grid; min-width: 0; gap: 16px; }
.overview__display-settings { padding: 16px; border-radius: var(--st-radius); background: var(--st-panel); }
.overview__scene { width: 100%; }
.overview__scene :deep(img) { filter: brightness(var(--scene-brightness)); }
.overview__scene :deep(figcaption) { padding: 30px 16px 12px; font-size: clamp(1.15rem, 3vw, 1.75rem); }
.overview__check, .overview__tools, nav { display: flex; align-items: center; gap: 10px; }
.overview__check { min-height: 44px; width: fit-content; cursor: pointer; }
.overview__tools { justify-content: space-between; }
.overview__tools button { min-height: 44px; min-width: 44px; }
.overview__label { color: var(--st-muted); font-size: .875rem; font-weight: 650; }
nav { flex-wrap: wrap; gap: 0 20px; margin-block: 20px 10px; border-top: 1px solid var(--st-edge); }
nav a { display: inline-flex; align-items: center; min-height: 44px; font-weight: 650; }
nav a:focus-visible { outline: 2px solid var(--st-accent); outline-offset: 2px; }
nav a:hover { text-decoration: underline; }
@media (min-width: 760px) {
  .overview__grid { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); }
}
</style>
