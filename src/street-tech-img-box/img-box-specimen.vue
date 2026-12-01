<script setup lang="ts">
import { demoImage } from '../stories/demo-images'
import type { StImgBoxItem } from './types'
import { ref } from 'vue'
import { StDialog } from '../street-tech-dialog'
import StImgBox from './st-img-box.vue'

const avatar = demoImage('profile-vyn-jojo-1', 'avatar')
const preview_open = ref(false)
const gallery: StImgBoxItem[] = ['vyn', 'lulu'].flatMap(name =>
  [1, 2, 3].map(n => ({ src: demoImage(`${name}-scene-${n}`), alt: `${name} 场景插画 ${n}` })))
</script>

<template>
  <div class="examples">
    <section>
      <h3>Avatar</h3>
      <div class="flex flex-wrap gap-[10px]">
        <StImgBox variant="avatar" :src="avatar" alt="Vyn 漫画头像" />
        <StImgBox variant="avatar" round :src="avatar" alt="Vyn 漫画头像" />
        <StImgBox variant="badge-avatar" :src="avatar" alt="Vyn 漫画头像" badge="LV.32" />
      </div>
    </section>
    <section>
      <h3>Portrait</h3>
      <StImgBox variant="portrait" :src="demoImage('luzura-o-portrait-1', 'portrait')" alt="Luzura 立绘" />
    </section>
    <section>
      <h3>Card Thumb</h3>
      <StImgBox v-bind="gallery[0]" variant="card-thumb" caption="Vyn · 场景档案" />
    </section>
    <section>
      <h3>Poster</h3>
      <StImgBox v-bind="gallery[3]" variant="poster" caption="AFTER HOURS" />
    </section>
    <section>
      <h3>Illustration</h3>
      <StImgBox v-bind="gallery[1]" variant="illustration" />
    </section>
    <section>
      <h3>Gallery</h3>
      <StImgBox variant="gallery" :items="gallery" />
    </section>
    <section>
      <h3>Story Cover</h3>
      <StImgBox v-bind="gallery[5]" variant="story-cover" caption="夜间来信" badge="CH. 01" />
    </section>
    <section>
      <h3>Preview</h3>
      <StImgBox
        v-bind="gallery[2]" variant="preview"
        preview-label="查看场景大图" @preview="preview_open = true"
      />
      <StDialog v-model:open="preview_open" title="场景预览" class="w-[min(54rem,95%)]">
        <StImgBox v-bind="gallery[2]" class="w-full" />
      </StDialog>
    </section>
    <section class="examples__hero">
      <h3>Hero</h3>
      <StImgBox v-bind="gallery[4]" variant="hero" />
    </section>
  </div>
</template>

<style scoped>
.examples {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 13.5rem), 1fr));
  gap: 20px;
}
.examples section { min-width: 0; }
.examples h3 {
  margin: 0 0 10px;
  color: var(--st-text);
  font-size: .875rem;
  font-style: italic;
  font-weight: 700;
}
.examples h3::before { margin-right: 6px; color: var(--st-accent); content: '//'; }
.examples__hero { grid-column: 1 / -1; }
</style>
