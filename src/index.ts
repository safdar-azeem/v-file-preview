import type { App } from 'vue'
import VFileViewer from './components/VFileViewer.vue'
import { useViewer } from './composables/useViewer'
import { FileCategory } from './types'
import type { VFileViewerProps } from './types'

export { VFileViewer, FileCategory, useViewer }
export type { VFileViewerProps }

export default {
  install(app: App) {
    app.component('VFileViewer', VFileViewer)
  }
}
