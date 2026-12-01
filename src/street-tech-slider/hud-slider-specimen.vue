<script setup lang="ts">
import { ref } from 'vue'
import { StSectionHeading } from '../street-tech-layout'
import { StSlider } from './index'

const charge = ref([73])
const slots = ref([3])
const reserve = ref([100])
const framed = ref([80])
</script>

<template>
  <section class="specimen">
    <StSectionHeading>HUD 进度器</StSectionHeading>
    <div class="specimen__board">
      <figure class="specimen__bay">
        <figcaption><code>charge-bar</code></figcaption>
        <StSlider v-model="charge" variant="charge-bar" label="推进器充能" :max="100" :step="1" />
      </figure>
      <figure class="specimen__bay specimen__dial">
        <figcaption><code>charge-dial</code></figcaption>
        <StSlider v-model="reserve" variant="charge-dial" label="核心储能" :max="100" :step="1" />
      </figure>
      <figure class="specimen__bay">
        <figcaption><code>ability-slots</code></figcaption>
        <StSlider v-model="slots" variant="ability-slots" label="战技槽位" :max="5" :step="1" />
      </figure>
      <figure class="specimen__bay">
        <figcaption><code>charge-frame</code></figcaption>
        <StSlider v-model="framed" variant="charge-frame" label="推进器功率" />
      </figure>
    </div>
  </section>
</template>

<style scoped>
.specimen {
  container-type: inline-size;
  max-width: 1060px;
}
.specimen__board {
  display: grid;
  gap: 1px;
  margin-block-start: 16px;
  border: 1px solid var(--st-line);
  overflow: hidden;
  border-radius: var(--st-radius);
  background: var(--st-line);
}
.specimen__bay {
  display: grid;
  min-inline-size: 0;
  align-content: center;
  gap: 18px;
  margin: 0;
  padding: clamp(16px, 3cqi, 32px);
  background: var(--st-panel);
}
.specimen__bay figcaption {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--st-muted);
  font-size: .75rem;
}
.specimen__bay figcaption::before {
  width: 14px;
  height: 2px;
  transform: skewX(-30deg);
  background: var(--st-line-bright);
  content: '';
}
@container (min-width: 46rem) {
  .specimen__board { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); }
  .specimen__dial { grid-column: 2; grid-row: 1 / span 2; }
}
</style>
