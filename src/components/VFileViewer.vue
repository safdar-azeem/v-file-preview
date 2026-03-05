<script setup lang="ts">
import { computed } from 'vue'
import type { VFileViewerProps } from '../types'
import { FileCategory } from '../types'
import { getFileExtension, getFileCategory } from '../utils/file'

import PdfViewer from './previews/PdfViewer.vue'
import OfficeViewer from './previews/OfficeViewer.vue'
import ImageViewer from './previews/ImageViewer.vue'
import MediaViewer from './previews/MediaViewer.vue'
import CodeViewer from './previews/CodeViewer.vue'
import UnsupportedViewer from './previews/UnsupportedViewer.vue'

const props = withDefaults(defineProps<VFileViewerProps>(), {
	width: '100%',
	height: '100%',
	canDownload: true,
})

const emit = defineEmits<{
	(e: 'rendered'): void
	(e: 'error', error: Error): void
}>()

const activeComponent = computed(() => {
	const ext = getFileExtension(props.file, props.url, props.name)
	const category = getFileCategory(ext)

	switch (category) {
		case FileCategory.PDF:
			return PdfViewer
		case FileCategory.DOCX:
		case FileCategory.EXCEL:
			return OfficeViewer
		case FileCategory.IMAGE:
			return ImageViewer
		case FileCategory.VIDEO:
		case FileCategory.AUDIO:
			return MediaViewer
		case FileCategory.CODE:
			return CodeViewer
		default:
			return UnsupportedViewer
	}
})

// Caching key generator to ensure component preserves memory state across tabs when appropriate
const componentKey = computed(() => {
	if (props.file) {
		return props.file instanceof File
			? props.file.name
			: 'blob-' + Date.now()
	}
	return props.url || 'empty-viewer'
})

const onRendered = () => emit('rendered')
const onError = (error: Error) => emit('error', error)
</script>

<template>
	<div
		class="v-file-preview-wrapper"
		:style="{ width, height }">
		<KeepAlive :max="10">
			<component
				:is="activeComponent"
				:key="componentKey"
				:file="file"
				:url="url"
				:name="name"
				:can-download="canDownload"
				@rendered="onRendered"
				@error="onError" />
		</KeepAlive>
	</div>
</template>

<style scoped>
.v-file-preview-wrapper {
	position: relative;
	overflow: hidden;
	border-radius: 8px;
	border: 1px solid #e5e7eb;
	background-color: #ffffff;
}
</style>
