export interface VFileViewerProps {
  file?: File | Blob | null
  url?: string | null
  name?: string | null
  width?: string
  height?: string
  canDownload?: boolean
}

export enum FileCategory {
  PDF = 'pdf',
  DOCX = 'docx',
  EXCEL = 'excel',
  IMAGE = 'image',
  VIDEO = 'video',
  AUDIO = 'audio',
  CODE = 'code',
  UNKNOWN = 'unknown'
}
