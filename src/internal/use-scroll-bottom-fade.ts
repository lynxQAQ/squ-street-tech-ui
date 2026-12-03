import { useEventListener, useResizeObserver } from '@vueuse/core'
import { onMounted, onUpdated, ref } from 'vue'

export function useScrollBottomFade() {
  const viewport = ref<HTMLElement | null>(null)
  const content = ref<HTMLElement | null>(null)
  const has_more = ref(false)

  function measure_overflow() {
    const element = viewport.value
    has_more.value = !!element
      && element.scrollHeight - element.clientHeight - element.scrollTop > 1
  }

  // 展开折叠、容器缩放和内容换行都可能在没有滚动事件时改变剩余距离。
  useResizeObserver([viewport, content], measure_overflow)
  useEventListener(viewport, 'scroll', measure_overflow, { passive: true })
  onMounted(measure_overflow)
  onUpdated(measure_overflow)

  return { viewport, content, has_more }
}
