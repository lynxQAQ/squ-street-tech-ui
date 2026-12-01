<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { st_textures, type StTexture, type StTextureOptions, type StTexturePreset } from './textures'
import './textures/texture-layer.css'

const props = defineProps<{ texture: StTexture }>()
const options = computed<StTextureOptions>(() => {
  const input = props.texture
  if (typeof input === 'string')
    return Object.prototype.hasOwnProperty.call(st_textures, input) ? { preset: input as StTexturePreset } : { src: input }
  if (input && 'slice' in input)
    return { src: input }
  return input ?? { src: '' }
})

const preset = computed(() => {
  const value = options.value
  return 'preset' in value && Object.prototype.hasOwnProperty.call(st_textures, value.preset) ? value.preset : undefined
})
const source = computed(() => 'src' in options.value ? options.value.src : undefined)
const fileUrl = ref('')
watch(source, (src, _, onCleanup) => {
  fileUrl.value = ''
  if (!src || typeof src === 'string' || typeof window === 'undefined' || !URL.createObjectURL)
    return
  const url = URL.createObjectURL(src)
  fileUrl.value = url
  onCleanup(() => URL.revokeObjectURL(url))
}, { immediate: true })

function length(value?: string | number) {
  return typeof value === 'number' ? Math.max(0, value) + 'px' : value
}

function cssUrl(src: string) {
  // Quote the CSS string even for imported assets and filenames with parentheses.
  const escaped = src.replace(/["\\\n\r\f]/g, char => '\\' + char.charCodeAt(0).toString(16) + ' ')
  return src ? `url("${escaped}")` : 'none'
}

const style = computed(() => {
  const value = options.value
  const design = preset.value && st_textures[preset.value]
  const src = typeof source.value === 'string' ? source.value : fileUrl.value
  return {
    '--st-texture-image': 'image' in value ? value.image : cssUrl(design?.src ?? src),
    '--st-texture-size': length(value.size) ?? design?.size,
    '--st-texture-width': length(value.width),
    '--st-texture-height': length(value.height),
    '--st-texture-intensity': Number.isFinite(value.intensity) ? value.intensity : undefined,
  }
})
</script>

<template>
  <span aria-hidden="true" class="st-texture-layer" :data-preset="preset" :style="style" />
</template>
