// Why: Reka Slider observes its rendered thumb size, while jsdom does not provide ResizeObserver.
if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserverMock implements ResizeObserver {
    disconnect(): void {}

    observe(): void {}

    unobserve(): void {}
  }
}
