<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import VueOfficeDocx from '@vue-office/docx'
import VueOfficeExcel from '@vue-office/excel'
import '@vue-office/docx/lib/index.css'
import '@vue-office/excel/lib/index.css'
import type { VFileViewerProps } from '../../types'
import { getFileExtension } from '../../utils/file'

const props = defineProps<VFileViewerProps>()

const emit = defineEmits<{
  (e: 'rendered'): void
  (e: 'error', error: Error): void
}>()

const fileSource = ref<any>(null)

const isExcel = computed(() => {
  const ext = getFileExtension(props.file, props.url, props.name)
  return ['xlsx', 'xls', 'csv'].includes(ext)
})

watch(() => [props.file, props.url], () => {
  if (props.file) {
    const reader = new FileReader()
    reader.readAsArrayBuffer(props.file)
    reader.onload = () => {
      fileSource.value = reader.result
    }
  } else if (props.url) {
    fileSource.value = props.url
  }
}, { immediate: true })

const onRendered = () => emit('rendered')
const onError = (e: any) => emit('error', e instanceof Error ? e : new Error('Office render error'))
</script>

<template>
  <div class="office-viewer-container">
    <VueOfficeExcel v-if="isExcel" :src="fileSource" @rendered="onRendered" @error="onError" />
    <VueOfficeDocx v-else :src="fileSource" @rendered="onRendered" @error="onError" />
  </div>
</template>

<style scoped>
.office-viewer-container {
  width: 100%;
  height: 100%;
  overflow: auto;
  background-color: #f9fafb;
}
</style>
