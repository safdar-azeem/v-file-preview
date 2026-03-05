<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue'
import type { VFileViewerProps } from '../../types'

const props = withDefaults(defineProps<VFileViewerProps>(), {
  canDownload: true
})

const emit = defineEmits<{
  (e: 'rendered'): void
  (e: 'error', error: Error): void
}>()

const src = ref<string>('')

const handleContextMenu = (e: MouseEvent) => {
  if (!props.canDownload) {
    e.preventDefault()
  }
}

watch(() => [props.file, props.url], () => {
  if (src.value && src.value.startsWith('blob:')) {
    URL.revokeObjectURL(src.value)
  }
  
  if (props.file) {
    src.value = URL.createObjectURL(props.file)
  } else if (props.url) {
    src.value = props.url
  }
}, { immediate: true })

onBeforeUnmount(() => {
  if (src.value && src.value.startsWith('blob:')) {
    URL.revokeObjectURL(src.value)
  }
})
</script>

<template>
  <div class="image-viewer-container" @contextmenu="handleContextMenu">
    <img 
      v-if="src" 
      :src="src" 
      alt="Preview" 
      class="image-content"
      :class="{ 'no-select': !canDownload }"
      :draggable="canDownload"
      @load="emit('rendered')"
      @error="emit('error', new Error('Failed to load image'))"
    />
  </div>
</template>

<style scoped>
.image-viewer-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f3f4f6;
  padding: 24px;
}

.image-content {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.image-content.no-select {
  user-select: none;
  -webkit-user-select: none;
  -webkit-user-drag: none;
  -moz-user-select: none;
  -ms-user-select: none;
  pointer-events: none;
}
</style>
