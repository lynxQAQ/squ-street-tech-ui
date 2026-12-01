<script setup lang="ts">
import type { StDialogVariant } from './types'
import { ref } from 'vue'
import { StButton } from '../street-tech-button'
import StDialog from './st-dialog.vue'

const props = withDefaults(defineProps<{ variant: StDialogVariant, initiallyOpen?: boolean }>(), { initiallyOpen: true })
const open = ref(props.initiallyOpen)
const applied = ref(false)

function confirm() {
  applied.value = true
  open.value = false
}
</script>

<template>
  <StDialog
    v-model:open="open" :variant="variant" title="切换监听方案" description="新方案将应用到南岸舞台的现场返听。"
    cancel-label="取消" confirm-label="应用方案" @confirm="confirm"
  >
    <template #trigger><StButton size="sm">预览弹窗</StButton></template>
    <p class="dialog-specimen__setting">监听方案 <strong>排练模式</strong></p>
  </StDialog>
  <span v-if="applied" role="status">已应用排练模式</span>
</template>

<style scoped>
.dialog-specimen__setting { display: flex; justify-content: space-between; gap: 12px; margin: 0; }
</style>
