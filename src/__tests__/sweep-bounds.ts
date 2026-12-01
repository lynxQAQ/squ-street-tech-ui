import { expect, within } from 'storybook/test'

// Run in the Storybook browser. jsdom does not calculate scrollable overflow.
export async function check_sweep_bounds({ canvasElement }: { canvasElement: HTMLElement }) {
  const button = within(canvasElement).getByRole('button', { name: '进入舞台' })
  const container = button.parentElement!
  await expect(container.scrollWidth).toBe(container.clientWidth)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return

  button.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))
  const [sweep] = button.getAnimations({ subtree: true })
  if (!sweep)
    throw new Error('鼠标移入后应启动扫光')
  try {
    sweep.pause()
    const duration = Number(sweep.effect!.getTiming().duration)
    for (const progress of [0, 0.5, 0.99]) {
      sweep.currentTime = duration * progress
      await expect(container.scrollWidth).toBe(container.clientWidth)
    }
  }
  finally {
    sweep.cancel()
  }
}
