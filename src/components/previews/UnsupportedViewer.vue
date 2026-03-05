<script setup lang="ts">
import { FileQuestion } from 'lucide-vue-next'
import type { VFileViewerProps } from '../../types'
import { getFileExtension } from '../../utils/file'
import { computed, onMounted } from 'vue'

const props = defineProps<VFileViewerProps>()

const emit = defineEmits<{
  (e: 'error', error: Error): void
}>()

const extension = computed(() => getFileExtension(props.file, props.url, props.name))

onMounted(() => {
  emit('error', new Error(`Unsupported file type: ${extension.value}`))
})
</script>

<template>
  <div class="unsupported-container">
    <div class="icon-wrapper">
      <FileQuestion :size="48" color="#9ca3af" />
    </div>
    <h3 class="title">Preview Not Available</h3>
    <p class="subtitle">The file type <span class="ext">.{{ extension }}</span> is currently not supported for direct preview.</p>
  </div>
</template>

<style scoped>
.unsupported-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #f9fafb;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  padding: 24px;
  text-align: center;
}

.icon-wrapper {
  margin-bottom: 16px;
  padding: 24px;
  background-color: #f3f4f6;
  border-radius: 50%;
}

.title {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 8px 0;
}

.subtitle {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.ext {
  font-weight: 600;
  color: #4b5563;
}
</style>
