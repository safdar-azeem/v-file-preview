import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { resolve } from 'node:path'

test('keeps browser-only preview engines out of the SSR entry graph', async () => {
  const viewerSource = await readFile(
    resolve(process.cwd(), 'src/components/VFileViewer.vue'),
    'utf8',
  )
  const officeSource = await readFile(
    resolve(process.cwd(), 'src/components/previews/OfficeViewer.vue'),
    'utf8',
  )
  const staticViewerImport = /^import\s+.+\s+from\s+['"].+\/previews\/.+['"]/m

  assert.doesNotMatch(viewerSource, staticViewerImport)
  assert.match(viewerSource, /onMounted\(\(\)\s*=>/)
  assert.match(officeSource, /@vue-office\/docx/)
})

test('uses an SSR-safe URL base when resolving file extensions', async () => {
  const utilitySource = await readFile(resolve(process.cwd(), 'src/utils/file.ts'), 'utf8')
  assert.match(utilitySource, /typeof window === ['"]undefined['"]/)
})
