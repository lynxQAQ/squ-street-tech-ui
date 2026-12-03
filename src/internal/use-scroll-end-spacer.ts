import type { Ref } from 'vue'
import { useResizeObserver } from '@vueuse/core'
import { ref } from 'vue'

export function useScrollEndSpacer(viewport: Ref<HTMLElement | null>, content: Ref<HTMLElement | null>) {
  const show_end_spacer = ref(false)

  useResizeObserver(() => content.value ? [viewport.value, content.value] : [], () => {
    const view = viewport.value
    const body = content.value
    // Measure only the actual content, so the spacer cannot keep itself visible.
    show_end_spacer.value = Boolean(view && body && body.offsetHeight > view.clientHeight)
  })

  return show_end_spacer
}
