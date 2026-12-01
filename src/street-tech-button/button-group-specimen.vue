<script setup lang="ts">
import { Crosshair, SquareArrowOutUpRight } from '@lucide/vue'
import { reactive } from 'vue'
import StButtonGroup from './st-button-group.vue'
import StButtonGroupItem from './st-button-group-item.vue'

const props = withDefaults(defineProps<{
  playground?: boolean
  label?: string
  angle?: number
  gap?: number
  height?: number
  mainRatio?: number
  markRatio?: number
  lastWidth?: number
  lastFill?: string
  lastInk?: string
}>(), { mainRatio: 3, markRatio: 1 })
const joined = reactive<Record<number, boolean>>({})
const pinned = reactive<Record<number, boolean>>({})
const details = reactive<Record<number, boolean>>({})
</script>

<template>
  <main class="group-specimen">
    <h1>按键组</h1>
    <div class="group-specimen__stage">
      <section v-for="count in (playground ? [3] : [2, 3])" :key="count">
        <h2>{{ count === 2 ? '双键' : '三键' }}</h2>
        <StButtonGroup
          :label="label ?? (count === 2 ? '双键牌桌操作' : '三键牌桌操作')"
          :class="{ 'group-specimen__pair': count === 2 }" :height="height ?? 64" :angle="angle" :gap="gap"
        >
          <StButtonGroupItem mark :ratio="mainRatio" :aria-pressed="!!joined[count]" @click="joined[count] = !joined[count]">
            {{ joined[count] ? '已加入牌桌' : 'Join the Table' }}
          </StButtonGroupItem>
          <StButtonGroupItem
            v-if="count === 3" :ratio="markRatio" aria-label="标记牌桌"
            :aria-pressed="!!pinned[count]" class="group-specimen__icon" @click="pinned[count] = !pinned[count]"
          >
            <Crosshair aria-hidden="true" />
          </StButtonGroupItem>
          <StButtonGroupItem
            :width="lastWidth" class="group-specimen__icon"
            :style="{ background: props.lastFill, color: props.lastInk }"
            aria-label="查看牌桌详情" :aria-expanded="!!details[count]" @click="details[count] = !details[count]"
          >
            <SquareArrowOutUpRight aria-hidden="true" />
          </StButtonGroupItem>
        </StButtonGroup>
        <p v-if="details[count]" class="group-specimen__details">周六晚场 · 四人牌桌 · {{ joined[count] ? '已入座' : '开放加入' }}</p>
      </section>
    </div>
  </main>
</template>

<style scoped>
.group-specimen { max-width: 680px; }
h1 { margin: 0 0 18px; font-size: clamp(24px, 4vw, 36px); font-weight: 850; line-height: 1.2; }
.group-specimen__stage {
  display: grid;
  gap: 28px;
  padding: clamp(14px, 4vw, 38px);
  border-radius: var(--st-radius);
  background: var(--st-raised);
}
h2 { margin: 0 0 10px; font-size: .8rem; font-weight: 650; color: var(--st-muted); }
.group-specimen__pair { width: 80%; }
.group-specimen__stage :deep(.group-specimen__icon) { color: color-mix(in srgb, var(--st-text) 55%, var(--st-panel)); }
.group-specimen__icon svg { width: 1.25em; height: 1.25em; }
.group-specimen__stage :deep([aria-pressed="true"]) { color: var(--st-accent); }
.group-specimen__details { margin-top: 12px; font-size: .875rem; color: var(--st-muted); }
@media (max-width: 450px) {
  .group-specimen__pair { width: 90%; }
}
</style>
