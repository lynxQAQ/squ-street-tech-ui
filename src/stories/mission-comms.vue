<script setup lang="ts">
import { demoImage } from './demo-images'
import { ref } from 'vue'
import { StBubble } from '../street-tech-bubble'
import { StButton } from '../street-tech-button'
import { StImgBox } from '../street-tech-img-box'
import { StToast, StToastRegion } from '../street-tech-toast'

const marked = ref(false)
const show_notice = ref(false)

function toggle_marker() {
  marked.value = !marked.value
  show_notice.value = true
}
</script>

<template>
  <article class="mission-comms">
    <StImgBox
      variant="hero" :src="demoImage('lulu-scene-4', 'scene')"
      alt="暮色中的石拱门，紫色微光穿过遗迹" badge="勘察影像"
    >
      <template #caption>
        <h2 class="mission-comms__title">
          遗迹集合点
        </h2>
      </template>
    </StImgBox>

    <section class="mission-comms__channel" aria-label="小队通讯">
      <header class="flex items-center justify-between gap-[10px]">
        <h3 class="font-bold">
          小队通讯
        </h3>
        <StBubble variant="status" status="online">
          已连接
        </StBubble>
      </header>
      <StBubble>
        <template #avatar>
          <StImgBox
            class="mission-comms__avatar" variant="avatar" alt="侦察员"
            :src="demoImage('profile-lulu-jojo-1', 'avatar')"
          />
        </template>
        找到拱门了。把这里标在小队地图上吧。
      </StBubble>
      <StBubble v-if="marked" variant="reply" side="outgoing" reply-to="侦察员 · 遗迹拱门">
        集合点已标记，拱门见。
      </StBubble>
      <StButton
        class="justify-self-end" :variant="marked ? 'secondary' : 'primary'"
        size="compact" show-stripes @click="toggle_marker"
      >
        {{ marked ? '撤回标记' : '标记集合点' }}
      </StButton>
      <StToastRegion position="inline" :duration="Infinity">
        <StToast
          :key="marked ? 'marked' : 'withdrawn'" v-model:open="show_notice"
          :variant="marked ? 'success' : 'info'"
          :title="marked ? '小队地图已更新' : '集合点已撤回'"
          :description="marked ? '队友现在可以看到遗迹拱门的位置。' : undefined"
        />
      </StToastRegion>
    </section>
  </article>
</template>

<style scoped>
.mission-comms {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  align-items: start;
  gap: 20px;
  max-width: 900px;
}
.mission-comms__title {
  font-size: clamp(1.25rem, 3vw, 2rem);
  font-weight: 900;
  font-style: italic;
  line-height: 1.2;
}
.mission-comms__channel { display: grid; gap: 16px; min-width: 0; }
.mission-comms__avatar { width: 40px; }
</style>
