<script setup lang="ts">
import DemoIcon from '../stories/demo-icon.vue'
import type { StFrameVariant } from './frame-types'
import { reactive } from 'vue'
import StSectionHeading from '../street-tech-layout/st-section-heading.vue'
import { st_frame_variants } from './frame-types'
import { StNavItem, StSidebar, StSidebarContent, StSidebarHeader } from './index'

const current = reactive<Partial<Record<StFrameVariant, string>>>({})
const channels = ['屋顶排练室', '工业区演出筹备组', '环线车库']
</script>

<template>
  <div class="frame-gallery">
    <figure v-for="variant in st_frame_variants" :key="variant">
      <figcaption>{{ variant }}</figcaption>
      <StSidebar :variant="variant" :aria-label="`城市频道 · ${variant}`">
        <StSidebarHeader>
          <StSectionHeading>城市频道</StSectionHeading>
        </StSidebarHeader>
        <StSidebarContent list-label="空间" scroll-label="空间列表">
          <template #navigation>
            <StNavItem
              v-for="item in ['通讯', '通知']" :key="item"
              :active="current[variant] === item" @click="current[variant] = item"
            >
              <template #leading>
                <DemoIcon :name="item === '通讯' ? 'message-circle' : 'bell'" />
              </template>
              {{ item }}
              <template v-if="item === '通知'" #trailing>
                2
              </template>
            </StNavItem>
          </template>
          <StNavItem
            v-for="channel in channels" :key="channel" compact
            :active="(current[variant] ?? channels[1]) === channel"
            @click="current[variant] = channel"
          >
            <template #leading>
              <DemoIcon name="house" />
            </template>
            {{ channel }}
          </StNavItem>
        </StSidebarContent>
      </StSidebar>
    </figure>
  </div>
</template>

<style scoped>
.frame-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 216px), 1fr));
  gap: 24px 16px;
  max-width: 1440px;
}
figure { display: flex; flex-direction: column; gap: 10px; min-width: 0; margin: 0; }
figcaption {
  padding-inline: 6px;
  color: var(--st-muted);
  text-transform: uppercase;
  font: 700 .75rem/1.4 ui-monospace, monospace;
  letter-spacing: .1em;
}
</style>
