<script setup lang="ts">
import { ref, watch, computed, onBeforeUnmount } from 'vue'
import type { VFileViewerProps } from '../../types'
import { getFileExtension } from '../../utils/file'

const props = withDefaults(defineProps<VFileViewerProps>(), {
  canDownload: true
})

const emit = defineEmits<{
  (e: 'rendered'): void
  (e: 'error', error: Error): void
}>()

const src = ref<string>('')

const isAudio = computed(() => {
  const ext = getFileExtension(props.file, props.url, props.name)
  return ['mp3', 'wav', 'ogg'].includes(ext)
})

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
  <div class="media-viewer-container" @contextmenu="handleContextMenu">
    <audio 
      v-if="isAudio" 
      :src="src" 
      controls 
      :controlslist="!canDownload ? 'nodownload' : undefined"
      class="media-audio"
      @loadeddata="emit('rendered')"
      @error="emit('error', new Error('Failed to load audio'))"
    ></audio>
    <video 
      v-else 
      :src="src" 
      controls 
      :controlslist="!canDownload ? 'nodownload' : undefined"
      class="media-video"
      @loadeddata="emit('rendered')"
      @error="emit('error', new Error('Failed to load video'))"
    ></video>
  </div>
</template>

<style scoped>
.media-viewer-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #111827;
  padding: 24px;
}

.media-audio {
  width: 100%;
  max-width: 400px;
}

.media-video {
  max-width: 100%;
  max-height: 100%;
  outline: none;
  border-radius: 8px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.5);
}
</style>
