<script setup lang="ts">
import type { DropdownMenuRootEmits, DropdownMenuRootProps } from 'reka-ui'
import { DropdownMenuRoot } from 'reka-ui'
import { computed, ref } from 'vue'
import { useVisibleOpenState } from '../internal/config'

const props = withDefaults(defineProps<DropdownMenuRootProps>(), { open: undefined, modal: true })
const emit = defineEmits<DropdownMenuRootEmits>()
const localOpen = ref(props.defaultOpen ?? false)
const open = computed({
  get: () => props.open ?? localOpen.value,
  set(value: boolean) {
    if (props.open === undefined)
      localOpen.value = value
    emit('update:open', value)
  },
})
const visibleOpen = useVisibleOpenState(open)
</script>

<template>
  <DropdownMenuRoot v-model:open="visibleOpen" :dir="dir" :modal="modal" v-slot="state">
    <slot v-bind="state" />
  </DropdownMenuRoot>
</template>
