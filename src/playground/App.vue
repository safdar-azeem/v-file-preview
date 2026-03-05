<script setup lang="ts">
import { ref } from 'vue'
import { VFileViewer, useViewer } from '../index'

const {
	isLoading,
	isError,
	errorMessage,
	handleLoadStart,
	handleLoadSuccess,
	handleLoadError,
} = useViewer()

const activeTab = ref<'pdf' | 'docx' | 'image' | 'video' | 'code'>('pdf')
const allowDownload = ref(true)

const testFiles = {
	pdf: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf',
	docx: '/demo.docx',
	image: '/placeholder_banner.png',
	video: 'https://www.w3schools.com/html/mov_bbb.mp4',
	code: 'https://raw.githubusercontent.com/vuejs/core/main/package.json',
}

const getFileName = (tab: string) => {
	const map: Record<string, string> = {
		pdf: 'document.pdf',
		docx: 'document.docx',
		image: 'photo.jpg',
		video: 'movie.mp4',
		code: 'package.json',
	}
	return map[tab] || 'unknown.txt'
}

const handleTabChange = (tab: keyof typeof testFiles) => {
	activeTab.value = tab
	handleLoadStart()
}
</script>

<template>
	<div
		class="p-8 max-w-5xl mx-auto flex flex-col gap-6 text-gray-900 bg-gray-50 min-h-screen">
		<div
			class="flex flex-col bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
			<div
				class="p-6 border-b border-gray-200 flex justify-between items-center bg-gray-100">
				<div>
					<h1 class="text-2xl font-bold text-gray-900">
						v-file-preview Playground
					</h1>
					<p class="text-sm text-gray-600">
						Production Ready Modular File Previewer for Vue 3
					</p>
				</div>
				<div class="flex items-center gap-6">
					<label
						class="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-800">
						<input
							type="checkbox"
							v-model="allowDownload"
							class="w-4 h-4 text-black rounded border-gray-400 focus:ring-black" />
						Allow Download
					</label>
					<span
						v-if="isLoading"
						class="text-sm font-medium text-blue-600"
						>Loading Preview...</span
					>
					<span
						v-if="isError"
						class="text-sm font-medium text-red-600"
						>{{ errorMessage }}</span
					>
				</div>
			</div>

			<div
				class="flex px-6 pt-4 gap-4 bg-gray-50 border-b border-gray-200">
				<button
					v-for="(url, tab) in testFiles"
					:key="tab"
					@click="handleTabChange(tab)"
					:class="[
						'pb-3 px-2 font-semibold text-sm transition-colors border-b-2 capitalize',
						activeTab === tab
							? 'border-gray-900 text-gray-900'
							: 'border-transparent text-gray-500 hover:text-gray-800',
					]">
					{{ tab }} Preview
				</button>
			</div>
		</div>

		<div>
			<VFileViewer
				:url="testFiles[activeTab]"
				:name="getFileName(activeTab)"
				:can-download="allowDownload"
				@rendered="handleLoadSuccess"
				@error="handleLoadError" />
		</div>
	</div>
</template>
