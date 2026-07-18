import { EXTENSION_MAP } from '../constants'
import { FileCategory } from '../types'

export function getFileExtension(file?: File | Blob | null, url?: string | null, name?: string | null): string {
  if (file && 'name' in file && file.name) {
    return extractExtension(file.name)
  }
  if (name) {
    return extractExtension(name)
  }
  if (url) {
    try {
      const baseUrl = typeof window === 'undefined' ? 'http://localhost' : window.location.origin
      const urlObj = new URL(url, baseUrl)
      const pathname = decodeURIComponent(urlObj.pathname)
      return extractExtension(pathname)
    } catch {
      return extractExtension(decodeURIComponent(url))
    }
  }
  return ''
}

function extractExtension(filename: string): string {
  const cleanName = filename.split('?')[0].split('#')[0]
  const idx = cleanName.lastIndexOf('.')
  return idx !== -1 ? cleanName.substring(idx + 1).toLowerCase() : ''
}

export function getFileCategory(extension: string): FileCategory {
  return EXTENSION_MAP[extension] || FileCategory.UNKNOWN
}

export async function resolveFileSource(file?: File | Blob | null, url?: string | null): Promise<ArrayBuffer | string | null> {
  if (file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsArrayBuffer(file)
      reader.onload = () => resolve(reader.result as ArrayBuffer)
      reader.onerror = (e) => reject(e)
    })
  }
  if (url) {
    return url
  }
  return null
}
