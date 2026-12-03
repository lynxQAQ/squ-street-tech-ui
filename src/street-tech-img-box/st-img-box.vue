<script setup lang="ts">
import { Image, Maximize2 } from '@lucide/vue'
import type { HTMLAttributes } from 'vue'
import type { StImgBoxItem, StImgBoxVariant } from './types'
import { computed } from 'vue'
import FallbackImage from '../internal/FallbackImage.vue'
import { cn } from '../internal/classes'
import { normalize_image_src } from '../internal/image-url'
import { StButton } from '../street-tech-button'
import '../theme.css'
import './img-box.css'

const props = withDefaults(defineProps<{
  variant?: StImgBoxVariant
  src?: string
  alt?: string
  fallbackSrc?: string | readonly string[]
  items?: readonly StImgBoxItem[]
  round?: boolean
  caption?: string
  badge?: string
  previewLabel?: string
  imageClass?: HTMLAttributes['class']
  captionClass?: HTMLAttributes['class']
}>(), { variant: 'illustration', alt: '', items: () => [] })

const emit = defineEmits<{ preview: [event: MouseEvent] }>()
const is_gallery = computed(() => props.variant === 'gallery')
function resolve_tile(item: StImgBoxItem): StImgBoxItem {
  const src = normalize_image_src(item.src)
  if (src)
    return { ...item, src }
  const fallback = item.fallbackSrc
  const first = typeof fallback === 'string' ? fallback : fallback?.find(normalize_image_src)
  return { ...item, src: normalize_image_src(first) }
}
const tiles = computed<StImgBoxItem[]>(() => {
  if (is_gallery.value)
    return props.items.length ? props.items.slice(0, 4).map(resolve_tile) : [{ src: '', alt: props.alt }]
  return [resolve_tile({ src: props.src ?? '', alt: props.alt, fallbackSrc: props.fallbackSrc })]
})
const round_frame = computed(() =>
  props.variant === 'badge-avatar' || (props.variant === 'avatar' && props.round))
</script>

<template>
  <figure class="st-theme-fallback st-img-box" :data-variant="variant" :data-round="round_frame || undefined">
    <div class="st-img-box__shell">
      <div class="st-img-box__window" :data-tiles="tiles.length">
        <div v-for="(tile, index) in tiles" :key="index" class="st-img-box__tile">
          <FallbackImage
            v-if="tile.src"
            :src="tile.src" :alt="tile.alt" :fallback-src="tile.fallbackSrc" :placeholder="false"
            :class="cn('st-img-box__image object-cover', imageClass)"
          />
          <span
            v-else class="st-img-box__empty" :role="tile.alt ? 'img' : undefined"
            :aria-label="tile.alt || undefined"
          >
            <Image class="st-icon" aria-hidden="true" />
          </span>
          <span v-if="is_gallery && index === 3 && items.length > 4" class="st-img-box__count">
            +{{ items.length - 4 }}
          </span>
        </div>
      </div>
    </div>
    <StButton
      v-if="variant === 'preview' && previewLabel" icon-only size="sm" variant="secondary"
      class="st-img-box__preview" :aria-label="previewLabel" @click="emit('preview', $event)"
    >
      <Maximize2 class="st-icon" aria-hidden="true" />
    </StButton>
    <span v-if="badge || $slots.badge" class="st-img-box__badge">
      <slot name="badge">{{ badge }}</slot>
    </span>
    <figcaption v-if="caption || $slots.caption" class="st-img-box__caption" :class="captionClass">
      <slot name="caption">
        {{ caption }}
      </slot>
    </figcaption>
  </figure>
</template>
