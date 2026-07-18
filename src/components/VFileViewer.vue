<script setup lang="ts">
import { computed, markRaw, onMounted, shallowRef, watch, type Component } from 'vue'
import type { VFileViewerProps } from '../types'
import { FileCategory } from '../types'
import { getFileExtension, getFileCategory } from '../utils/file'

const props = withDefaults(defineProps<VFileViewerProps>(), {
	width: '100%',
	height: '100%',
	canDownload: true,
})

const emit = defineEmits<{
	(e: 'rendered'): void
	(e: 'error', error: Error): void
}>()

const category = computed(() => {
	const ext = getFileExtension(props.file, props.url, props.name)
	return getFileCategory(ext)
})

const previewLoaders: Record<FileCategory, () => Promise<{ default: Component }>> = {
	[FileCategory.PDF]: () => import('./previews/PdfViewer.vue'),
	[FileCategory.DOCX]: () => import('./previews/OfficeViewer.vue'),
	[FileCategory.EXCEL]: () => import('./previews/OfficeViewer.vue'),
	[FileCategory.IMAGE]: () => import('./previews/ImageViewer.vue'),
	[FileCategory.VIDEO]: () => import('./previews/MediaViewer.vue'),
	[FileCategory.AUDIO]: () => import('./previews/MediaViewer.vue'),
	[FileCategory.CODE]: () => import('./previews/CodeViewer.vue'),
	[FileCategory.UNKNOWN]: () => import('./previews/UnsupportedViewer.vue'),
}
const activeComponent = shallowRef<Component | null>(null)
const viewerState = shallowRef<'loading' | 'ready' | 'error'>('loading')
let mounted = false
let loadGeneration = 0

const loadPreview = async (nextCategory: FileCategory) => {
	const generation = ++loadGeneration
	activeComponent.value = null
	viewerState.value = 'loading'
	try {
		const loaded = await previewLoaders[nextCategory]()
		if (generation !== loadGeneration) return
		activeComponent.value = markRaw(loaded.default)
		viewerState.value = 'ready'
	} catch (error) {
		if (generation !== loadGeneration) return
		viewerState.value = 'error'
		emit('error', error instanceof Error ? error : new Error('Failed to load file preview'))
	}
}

onMounted(() => {
	mounted = true
	void loadPreview(category.value)
})

watch(category, (nextCategory) => {
	if (mounted) void loadPreview(nextCategory)
})

// Caching key generator to ensure component preserves memory state across tabs when appropriate
const componentKey = computed(() => {
	if (props.file) {
		return typeof File !== 'undefined' && props.file instanceof File
			? props.file.name
			: `blob-${props.name || props.file.size}-${props.file.type}`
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
		<KeepAlive v-if="viewerState === 'ready' && activeComponent" :max="10">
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
		<div v-else-if="viewerState === 'error'" class="v-file-preview-status" role="alert">
			This file preview is unavailable.
		</div>
		<div v-else class="v-file-preview-status" role="status" aria-live="polite">
			Loading file preview…
		</div>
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

.v-file-preview-status {
	display: grid;
	min-height: 12rem;
	place-items: center;
	padding: 1.5rem;
	color: #6b7280;
	font-size: 0.875rem;
	text-align: center;
}
</style>
