import path from 'path'
import dts from 'vite-plugin-dts'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
	publicDir: false,
	plugins: [
		vue(),
		dts({
			include: [
				'src/index.ts',
				'src/types.ts',
				'src/constants.ts',
				'src/components/**/*.vue',
				'src/utils/**/*.ts',
				'src/composables/**/*.ts',
			],
			exclude: ['src/playground/**', 'src/main.ts', 'src/vite-env.d.ts'],
			copyDtsFiles: true,
			rollupTypes: true,
		}),
	],
	resolve: {
		alias: {
			'@': path.resolve(__dirname, 'src'),
		},
	},
	build: {
		lib: {
			entry: path.resolve(__dirname, 'src/index.ts'),
			name: 'VFileViewer',
			formats: ['es', 'cjs'],
			fileName: (format) =>
				`v-file-preview.${format === 'es' ? 'js' : 'cjs'}`,
		},
		rollupOptions: {
			external: [
				'vue',
				'pdfjs-dist',
				'@vue-office/docx',
				'@vue-office/excel',
				'vue-codemirror',
				'codemirror',
				'@codemirror/lang-javascript',
				'@codemirror/lang-json',
				'@codemirror/lang-html',
				'lucide-vue-next',
				'@vueuse/core',
			],
			output: {
				globals: {
					vue: 'Vue',
					'pdfjs-dist': 'pdfjsLib',
				},
				exports: 'named',
			},
		},
	},
})
