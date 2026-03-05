<script setup lang="ts">
import { ref, watch } from 'vue'
import { Codemirror } from 'vue-codemirror'
import { javascript } from '@codemirror/lang-javascript'
import { json } from '@codemirror/lang-json'
import { html } from '@codemirror/lang-html'
import type { VFileViewerProps } from '../../types'

const props = defineProps<VFileViewerProps>()

const emit = defineEmits<{
  (e: 'rendered'): void
  (e: 'error', error: Error): void
}>()

const codeContent = ref('')
const extensions = [javascript(), json(), html()]

const loadContent = async () => {
  try {
    if (props.file) {
      codeContent.value = await props.file.text()
    } else if (props.url) {
      const response = await fetch(props.url)
      codeContent.value = await response.text()
    }
    emit('rendered')
  } catch (err) {
    emit('error', err instanceof Error ? err : new Error('Failed to load text content'))
  }
}

watch(() => [props.file, props.url], () => {
  loadContent()
}, { immediate: true })
</script>

<template>
  <div class="code-viewer-container">
    <Codemirror
      v-model="codeContent"
      :extensions="extensions"
      :disabled="true"
      :tab-size="2"
      class="cm-wrapper"
    />
  </div>
</template>

<style scoped>
.code-viewer-container {
  width: 100%;
  height: 100%;
  overflow: auto;
  background-color: #ffffff;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}
.cm-wrapper {
  height: 100%;
}
</style>
