<script setup lang="ts">
import { Link2Off } from '@lucide/vue'
import { computed, nextTick, normalizeClass, onBeforeUnmount, ref, useAttrs, watch } from 'vue'
import { normalize_image_src } from './image-url'

defineOptions({
  name: 'FallbackImage',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<{
  as?: 'div' | 'span'
  src?: string | null
  fallbackSrc?: string | readonly string[] | null
  alt?: string
  emptyOnError?: boolean
  placeholder?: boolean
  transparentBackground?: boolean
}>(), {
  as: 'div',
  src: '',
  fallbackSrc: '',
  alt: '',
  emptyOnError: false,
  placeholder: true,
  transparentBackground: false,
})

const emit = defineEmits<{
  load: [event: Event]
  error: [event: Event]
}>()

const root_ref = ref<HTMLElement | null>(null)
const image_ref = ref<HTMLImageElement | null>(null)
const requested_src = ref('')
const active_src = ref('')
const display_src = ref('')
let remaining_fallbacks: string[] = []
const image_loaded = ref(false)
const image_failed = ref(false)
const preload_started = ref(false)
const attrs = useAttrs()

const transparent_placeholder_src
  = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22/%3E'

let active_load_id = 0
let preload_image: HTMLImageElement | null = null
let visibility_observer: IntersectionObserver | null = null
let is_forwarding_preload_error = false

function normalize_loading_mode(value: unknown): 'lazy' | 'eager' {
  return value === 'eager' ? 'eager' : 'lazy'
}

function resolve_next_fallback_src(): string | null {
  return remaining_fallbacks.shift() ?? null
}

const should_use_transparent_background = computed(() => props.transparentBackground)

const should_show_loading_placeholder = computed(() => {
  return props.placeholder && !image_loaded.value && !should_use_transparent_background.value
})

const loading_mode = computed(() => normalize_loading_mode(attrs.loading))

const rendered_src = computed(() => {
  return display_src.value || transparent_placeholder_src
})

const normalized_attr_class = computed(() => normalizeClass(attrs.class))

const root_attrs = computed(() => {
  const { draggable: _draggable, loading: _loading, ...rest_attrs } = attrs
  return rest_attrs
})

const image_draggable = computed<boolean | 'true' | 'false' | undefined>(() => {
  const draggable = attrs.draggable
  if (typeof draggable === 'boolean') {
    return draggable
  }
  if (draggable === '' || draggable === 'true') {
    return 'true'
  }
  if (draggable === 'false') {
    return 'false'
  }
  return undefined
})

const should_apply_default_position = computed(() => {
  return !/\b(?:absolute|fixed|relative|static|sticky)\b/.test(normalized_attr_class.value)
})

const should_show_error_placeholder = computed(() => {
  return image_failed.value && requested_src.value && !props.emptyOnError
})

function cleanup_preload_image() {
  if (!preload_image) {
    return
  }

  preload_image.onload = null
  preload_image.onerror = null
  preload_image = null
}

function cleanup_visibility_observer() {
  visibility_observer?.disconnect()
  visibility_observer = null
}

function resolve_string_attr(...keys: string[]) {
  for (const key of keys) {
    const value = attrs[key]
    if (typeof value === 'string') {
      return value
    }
  }

  return undefined
}

function apply_preload_image_attrs(image: HTMLImageElement) {
  const cross_origin = resolve_string_attr('crossorigin', 'crossOrigin')
  const referrer_policy = resolve_string_attr('referrerpolicy', 'referrerPolicy')

  if (cross_origin) {
    image.crossOrigin = cross_origin
  }

  if (referrer_policy) {
    image.referrerPolicy = referrer_policy
  }
}

async function decode_preload_image(image: HTMLImageElement) {
  if (typeof image.decode !== 'function') {
    return
  }

  try {
    await image.decode()
  }
  catch {
    // Why: some loaded formats or browser states reject decode(); load success is still usable.
  }
}

async function dispatch_root_image_error(load_id: number) {
  await nextTick()

  if (load_id !== active_load_id) {
    return
  }

  image_failed.value = true
  display_src.value = ''

  const image = image_ref.value
  if (!image) {
    emit('error', new Event('error'))
    return
  }

  try {
    is_forwarding_preload_error = true
    image.dispatchEvent(new Event('error'))
  }
  finally {
    is_forwarding_preload_error = false
  }
}

async function dispatch_completed_root_image_load(load_id: number) {
  await nextTick()

  if (load_id !== active_load_id || image_loaded.value) {
    return
  }

  const image = image_ref.value
  if (image?.complete && image.naturalWidth > 0 && image.naturalHeight > 0) {
    image.dispatchEvent(new Event('load'))
  }
}

function start_preload(src = active_src.value) {
  if (!src || preload_started.value) {
    return
  }

  cleanup_visibility_observer()
  cleanup_preload_image()

  const load_id = active_load_id
  const image = new Image()
  preload_image = image
  preload_started.value = true

  image.decoding = 'async'
  apply_preload_image_attrs(image)

  image.onload = () => {
    void (async () => {
      await decode_preload_image(image)

      if (load_id !== active_load_id) {
        return
      }

      image_failed.value = false
      display_src.value = src
      void dispatch_completed_root_image_load(load_id)
    })()
  }

  image.onerror = () => {
    if (load_id !== active_load_id) {
      return
    }

    const fallback_src = resolve_next_fallback_src()
    if (fallback_src) {
      active_src.value = fallback_src
      preload_started.value = false
      start_preload(fallback_src)
      return
    }

    void dispatch_root_image_error(load_id)
  }

  image.src = src
}

async function schedule_preload_start() {
  cleanup_visibility_observer()

  if (!requested_src.value || display_src.value || preload_started.value) {
    return
  }

  if (loading_mode.value === 'eager') {
    start_preload()
    return
  }

  await nextTick()

  if (!requested_src.value || display_src.value || preload_started.value) {
    return
  }

  const image = root_ref.value
  if (typeof window === 'undefined' || !image || !window.IntersectionObserver) {
    start_preload()
    return
  }

  visibility_observer = new window.IntersectionObserver((entries) => {
    const should_start = entries.some(entry => entry.isIntersecting || entry.intersectionRatio > 0)
    if (should_start) {
      start_preload()
    }
  }, {
    rootMargin: '200px 0px',
  })
  visibility_observer.observe(image)
}

function reset_image_state(src: string) {
  active_load_id += 1
  cleanup_visibility_observer()
  cleanup_preload_image()

  const resolved_src = normalize_image_src(src)
  requested_src.value = resolved_src
  active_src.value = resolved_src
  display_src.value = ''
  const fallback = props.fallbackSrc
  const candidates = typeof fallback === 'string' || fallback == null ? [fallback] : fallback
  remaining_fallbacks = [...new Set(
    candidates
      .map(normalize_image_src)
      .map(normalize_image_src)
      .filter(url => url && url !== resolved_src),
  )]
  image_loaded.value = false
  image_failed.value = false
  preload_started.value = false

  void schedule_preload_start()
}

function handle_image_load(event: Event) {
  if (!display_src.value || image_failed.value) {
    return
  }

  image_loaded.value = true
  emit('load', event)
}

function handle_image_error(event: Event) {
  image_loaded.value = false

  if (is_forwarding_preload_error) {
    emit('error', event)
    return
  }

  if (!display_src.value) {
    return
  }

  const fallback_src = resolve_next_fallback_src()
  if (fallback_src) {
    active_src.value = fallback_src
    display_src.value = ''
    image_failed.value = false
    preload_started.value = false
    start_preload(fallback_src)
    return
  }

  image_failed.value = true
  display_src.value = ''
  emit('error', event)
}

watch(
  () => [props.src, props.fallbackSrc] as const,
  ([src]) => reset_image_state(normalize_image_src(src)),
  { immediate: true },
)

watch(loading_mode, () => {
  if (!requested_src.value || display_src.value || preload_started.value) {
    return
  }

  void schedule_preload_start()
})

onBeforeUnmount(() => {
  active_load_id += 1
  cleanup_visibility_observer()
  cleanup_preload_image()
})
</script>

<template>
  <component
    :is="props.as"
    v-if="requested_src"
    ref="root_ref"
    v-bind="root_attrs"
    class="st-fallback-image"
    :src="requested_src || undefined"
    :class="[
      should_apply_default_position ? 'st-fallback-image--default-position' : '',
      should_use_transparent_background && !should_show_error_placeholder ? 'st-fallback-image--transparent-background' : '',
      should_show_loading_placeholder ? 'st-fallback-image--loading' : '',
      should_show_error_placeholder ? 'st-fallback-image--error' : '',
    ]"
    :role="props.alt ? 'img' : undefined"
    :aria-label="props.alt || undefined"
  >
    <img
      ref="image_ref"
      aria-hidden="true"
      class="st-fallback-image__image"
      :class="[
        image_loaded && !image_failed ? 'st-fallback-image__image--loaded' : '',
      ]"
      :draggable="image_draggable"
      :loading="loading_mode"
      :src="rendered_src"
      :alt="props.alt"
      @load="handle_image_load"
      @error="handle_image_error"
    >
    <span
      v-if="should_show_error_placeholder"
      class="st-fallback-image__error-placeholder"
      aria-hidden="true"
    >
      <Link2Off class="st-icon st-fallback-image__error-icon" aria-hidden="true" />
    </span>
  </component>
</template>

<style scoped>
.st-fallback-image {
  overflow: hidden;
}

.st-fallback-image--default-position {
  position: relative;
}

.st-fallback-image__image {
  display: block;
  width: 100%;
  height: 100%;
  min-width: inherit;
  min-height: inherit;
  max-width: inherit;
  max-height: inherit;
  object-fit: inherit;
  object-position: inherit;
  border-radius: inherit;
  opacity: 0;
}

.st-fallback-image__image--loaded {
  opacity: 1;
}

.st-fallback-image--transparent-background {
  background-color: transparent;
  background-image: none;
}

.st-fallback-image--error {
  background-color: var(--st-raised, #222428);
  background-image: none;
}

.st-fallback-image__error-placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--st-line, #484a4f);
  pointer-events: none;
}

.st-fallback-image__error-icon {
  font-size: 1.25rem;
  line-height: 1;
}

.st-fallback-image--loading {
  background-image:
    linear-gradient(
      110deg,
      var(--st-raised, #222428) 0%,
      color-mix(in srgb, var(--st-line, #484a4f) 22%, var(--st-raised, #222428)) 34%,
      color-mix(in srgb, var(--st-muted, #a4a7ab) 16%, var(--st-panel, #151619)) 48%,
      color-mix(in srgb, var(--st-line, #484a4f) 20%, var(--st-raised, #222428)) 62%,
      var(--st-raised, #222428) 100%
    );
  background-size: 220% 100%;
  animation: st-fallback-image-metal-shine 1.35s ease-in-out infinite;
}

@keyframes st-fallback-image-metal-shine {
  0% {
    background-position: 120% 0;
  }

  100% {
    background-position: -120% 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .st-fallback-image--loading {
    animation: none;
  }
}
</style>
