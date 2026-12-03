<script setup lang="ts">
import type { StToastPosition, StToastVariant } from './types'
import { ref } from 'vue'
import { StButton } from '../street-tech-button'
import { StToast, StToastRegion } from './index'

withDefaults(defineProps<{
  position?: StToastPosition
  compact?: boolean
  stacked?: boolean
}>(), { position: 'inline' })
const samples: {
  variant: StToastVariant
  title: string
  description: string
  actionLabel?: string
  progress?: number
}[] = [
  { variant: 'info', title: 'Info', description: 'New content is available.' },
  { variant: 'success', title: 'Success', description: 'Saved successfully.' },
  { variant: 'warning', title: 'Warning', description: 'Storage is almost full.' },
  { variant: 'error', title: 'Error', description: 'Failed to upload. Please retry.' },
  { variant: 'mission', title: 'Mission updated', description: 'New objective: Reach the rooftop.', actionLabel: 'Track' },
  { variant: 'upload', title: 'Uploading…', description: '1.2 MB / 4.8 MB', progress: 25 },
  { variant: 'progress', title: 'Downloading resources', description: '320 MB / 640 MB', progress: 50 },
  { variant: 'action', title: 'Reward claimed', description: '+100 Credits', actionLabel: 'View' },
]
const version = ref(0)
const action_result = ref('')
function replay() {
  version.value++
  action_result.value = ''
}
function show_action(variant: StToastVariant) {
  action_result.value = variant === 'mission' ? 'Tracking rooftop objective.' : 'Balance: 100 credits.'
}
</script>

<template>
  <div class="st-toast-specimen" :class="{ 'st-toast-specimen--gallery': !stacked && position === 'inline' }">
    <div class="flex flex-wrap items-center gap-[10px]">
      <StButton variant="secondary" size="sm" @click="replay">
        重新显示提示
      </StButton>
      <span role="status">{{ action_result }}</span>
    </div>
    <StToastRegion :position="position" :duration="position === 'inline' ? Infinity : 6500">
      <StToast
        v-for="sample in (stacked ? samples.slice(0, 3) : samples)" :key="`${version}-${sample.variant}`"
        :variant="sample.variant" :title="sample.title" :description="compact ? undefined : sample.description"
        :action-label="compact ? undefined : sample.actionLabel" :compact="compact"
        :progress="compact ? undefined : sample.progress" @action="show_action(sample.variant)"
      />
    </StToastRegion>
  </div>
</template>

<style scoped>
.st-toast-specimen { display: grid; gap: 20px; }
.st-toast-specimen--gallery :deep(.st-toast-region) {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  align-items: start;
  gap: 18px;
  width: 100%;
}
</style>
