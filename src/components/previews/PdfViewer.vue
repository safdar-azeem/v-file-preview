<script setup lang="ts">
import { ref, onMounted, watch, onBeforeUnmount, shallowRef } from 'vue'
import * as pdfjsLib from 'pdfjs-dist'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url'
import {
	Download,
	ZoomIn,
	ZoomOut,
	ChevronLeft,
	ChevronRight,
	Maximize,
	Minimize,
} from '@lucide/vue'
import { useResizeObserver, useDebounceFn } from '@vueuse/core'
import type { VFileViewerProps } from '../../types'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

const props = withDefaults(defineProps<VFileViewerProps>(), {
	canDownload: true,
})

const emit = defineEmits<{
	(e: 'rendered'): void
	(e: 'error', error: Error): void
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const containerRef = ref<HTMLDivElement | null>(null)

const pdfDoc = shallowRef<pdfjsLib.PDFDocumentProxy | null>(null)
const currentPage = ref(1)
const totalPages = ref(0)
const scale = ref(1.0)
const loading = ref(true)
const isFullscreen = ref(false)

// Used for responsive adjustments
const unscaledWidth = ref(0)
const isAutoFit = ref(true)

let currentRenderTask: any = null

const renderPage = async (num: number) => {
	if (!pdfDoc.value || !canvasRef.value) return

	try {
		const page = await pdfDoc.value.getPage(num)
		const ctx = canvasRef.value.getContext('2d')
		if (!ctx) return

		const viewport = page.getViewport({ scale: scale.value })
		canvasRef.value.height = viewport.height
		canvasRef.value.width = viewport.width

		const renderContext = {
			canvasContext: ctx,
			viewport: viewport,
		}

		// Cancel the ongoing render task if the user zooms or paginates quickly
		if (currentRenderTask) {
			currentRenderTask.cancel()
		}

		currentRenderTask = page.render(renderContext)
		await currentRenderTask.promise
		currentRenderTask = null
	} catch (err: any) {
		// Ignore render cancellation errors
		if (err.name !== 'RenderingCancelledException') {
			console.error('PDF Render Error:', err)
		}
	}
}

const loadPdf = async () => {
	loading.value = true
	try {
		let source: any = props.url
		if (props.file) {
			const arrayBuffer = await props.file.arrayBuffer()
			source = new Uint8Array(arrayBuffer)
		}

		const loadingTask = pdfjsLib.getDocument(source)
		pdfDoc.value = await loadingTask.promise
		totalPages.value = pdfDoc.value.numPages
		currentPage.value = 1

		const page = await pdfDoc.value.getPage(1)
		const unscaledViewport = page.getViewport({ scale: 1.0 })
		unscaledWidth.value = unscaledViewport.width

		if (containerRef.value) {
			const containerWidth = containerRef.value.clientWidth
			if (containerWidth > 0 && unscaledWidth.value > 0) {
				scale.value = (containerWidth - 48) / unscaledWidth.value
			}
		}
		isAutoFit.value = true

		await renderPage(currentPage.value)
		emit('rendered')
	} catch (error) {
		emit(
			'error',
			error instanceof Error ? error : new Error('Failed to load PDF'),
		)
	} finally {
		loading.value = false
	}
}

const handlePrev = () => {
	if (currentPage.value <= 1) return
	currentPage.value--
	renderPage(currentPage.value)
}

const handleNext = () => {
	if (currentPage.value >= totalPages.value) return
	currentPage.value++
	renderPage(currentPage.value)
}

const handleZoomIn = () => {
	isAutoFit.value = false
	scale.value += 0.2
	renderPage(currentPage.value)
}

const handleZoomOut = () => {
	isAutoFit.value = false
	if (scale.value <= 0.4) return
	scale.value -= 0.2
	renderPage(currentPage.value)
}

const handleResetZoom = () => {
	if (!containerRef.value || !unscaledWidth.value) return

	if (scale.value === 1.0) {
		const containerWidth = containerRef.value.clientWidth
		if (containerWidth > 0) {
			scale.value = (containerWidth - 48) / unscaledWidth.value
			isAutoFit.value = true
		}
	} else {
		scale.value = 1.0
		isAutoFit.value = false
	}

	if (!loading.value) {
		renderPage(currentPage.value)
	}
}

const handleResize = useDebounceFn((entries: any[]) => {
	if (!isAutoFit.value || !unscaledWidth.value || !pdfDoc.value) return

	const entry = entries[0]
	const { width } = entry.contentRect

	if (width > 0) {
		const newScale = (width - 48) / unscaledWidth.value
		// Re-render only if the scale difference is meaningful to prevent visual stutter
		if (Math.abs(scale.value - newScale) > 0.02) {
			scale.value = newScale
			if (!loading.value) {
				renderPage(currentPage.value)
			}
		}
	}
}, 150)

// @ts-ignore
useResizeObserver(containerRef, handleResize)

const toggleFullscreen = async () => {
	if (!containerRef.value) return

	try {
		if (!document.fullscreenElement) {
			await containerRef.value.requestFullscreen()
		} else {
			await document.exitFullscreen()
		}
	} catch (err: any) {
		console.error(
			`Error attempting to enable/disable fullscreen mode: ${err.message}`,
		)
	}
}

const onFullscreenChange = () => {
	isFullscreen.value = !!document.fullscreenElement
}

const handleDownload = () => {
	if (!props.canDownload) return

	if (props.file) {
		const url = URL.createObjectURL(props.file)
		const a = document.createElement('a')
		a.href = url
		a.download = props.name || 'document.pdf'
		a.click()
		URL.revokeObjectURL(url)
	} else if (props.url) {
		const a = document.createElement('a')
		a.href = props.url
		a.download = props.name || 'document.pdf'
		a.click()
	}
}

const handleContextMenu = (e: MouseEvent) => {
	if (!props.canDownload) {
		e.preventDefault()
	}
}

watch(
	() => [props.file, props.url],
	() => {
		loadPdf()
	},
)

onMounted(() => {
	document.addEventListener('fullscreenchange', onFullscreenChange)
	loadPdf()
})

onBeforeUnmount(() => {
	document.removeEventListener('fullscreenchange', onFullscreenChange)
	if (pdfDoc.value) {
		pdfDoc.value.destroy()
	}
})
</script>

<template>
	<div
		class="pdf-viewer-container"
		ref="containerRef"
		:class="{ 'is-fullscreen': isFullscreen }">
		<div class="pdf-toolbar">
			<div class="toolbar-group">
				<button
					@click="handlePrev"
					:disabled="currentPage <= 1"
					class="toolbar-btn"
					title="Previous Page">
					<ChevronLeft :size="18" />
				</button>
				<span class="page-indicator"
					>{{ currentPage }} / {{ totalPages }}</span
				>
				<button
					@click="handleNext"
					:disabled="currentPage >= totalPages"
					class="toolbar-btn"
					title="Next Page">
					<ChevronRight :size="18" />
				</button>
			</div>

			<div class="toolbar-group">
				<button
					@click="handleZoomOut"
					class="toolbar-btn"
					title="Zoom Out">
					<ZoomOut :size="18" />
				</button>
				<button
					@click="handleResetZoom"
					class="zoom-indicator"
					title="Toggle 100% / Fit Width">
					{{ Math.round(scale * 100) }}%
				</button>
				<button
					@click="handleZoomIn"
					class="toolbar-btn"
					title="Zoom In">
					<ZoomIn :size="18" />
				</button>
				<button
					@click="toggleFullscreen"
					class="toolbar-btn"
					:title="isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'">
					<Minimize
						v-if="isFullscreen"
						:size="18" />
					<Maximize
						v-else
						:size="18" />
				</button>
			</div>

			<div
				class="toolbar-group"
				v-if="canDownload">
				<button
					@click="handleDownload"
					class="toolbar-btn"
					title="Download">
					<Download :size="18" />
				</button>
			</div>
		</div>

		<div
			class="pdf-canvas-wrapper"
			@contextmenu="handleContextMenu">
			<div
				v-if="loading"
				class="pdf-loader"></div>
			<canvas
				ref="canvasRef"
				class="pdf-canvas"
				:class="{ 'no-select': !canDownload }"></canvas>
		</div>
	</div>
</template>

<style scoped>
.pdf-viewer-container {
	display: flex;
	flex-direction: column;
	height: 100%;
	width: 100%;
	background-color: #f3f4f6;
	font-family:
		-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.pdf-viewer-container.is-fullscreen {
	background-color: #e5e7eb;
}

.pdf-toolbar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 12px 24px;
	background-color: #ffffff;
	border-bottom: 1px solid #e5e7eb;
	color: #374151;
}

.toolbar-group {
	display: flex;
	align-items: center;
	gap: 8px;
}

.toolbar-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 32px;
	height: 32px;
	border-radius: 6px;
	border: none;
	background: transparent;
	color: #4b5563;
	cursor: pointer;
	transition: background-color 0.2s;
}

.toolbar-btn:hover:not(:disabled) {
	background-color: #f3f4f6;
	color: #111827;
}

.toolbar-btn:disabled {
	opacity: 0.4;
	cursor: not-allowed;
}

.page-indicator {
	font-size: 14px;
	font-weight: 500;
	min-width: 60px;
	text-align: center;
	user-select: none;
}

.zoom-indicator {
	font-size: 14px;
	font-weight: 500;
	min-width: 60px;
	text-align: center;
	user-select: none;
	background: transparent;
	border: none;
	color: #4b5563;
	cursor: pointer;
	border-radius: 6px;
	padding: 6px 8px;
	transition: background-color 0.2s;
}

.zoom-indicator:hover {
	background-color: #f3f4f6;
	color: #111827;
}

.pdf-canvas-wrapper {
	flex: 1;
	overflow: auto;
	padding: 24px;
	text-align: center;
	position: relative;
}

.pdf-canvas {
	background-color: #ffffff;
	box-shadow:
		0 4px 6px -1px rgba(0, 0, 0, 0.1),
		0 2px 4px -1px rgba(0, 0, 0, 0.06);
	border-radius: 4px;
	margin: 0 auto;
	display: block;
	min-width: 100%;
}

.pdf-canvas.no-select {
	user-select: none;
	-webkit-user-select: none;
	-webkit-user-drag: none;
	-moz-user-select: none;
	-ms-user-select: none;
}

.pdf-loader {
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	width: 32px;
	height: 32px;
	border: 3px solid #e5e7eb;
	border-top-color: #6b7280;
	border-radius: 50%;
	animation: spin 1s linear infinite;
}

@keyframes spin {
	from {
		transform: translate(-50%, -50%) rotate(0deg);
	}
	to {
		transform: translate(-50%, -50%) rotate(360deg);
	}
}
</style>
