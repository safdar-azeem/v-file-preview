import { FileCategory } from './types'

export const EXTENSION_MAP: Record<string, FileCategory> = {
  pdf: FileCategory.PDF,
  
  docx: FileCategory.DOCX,
  
  xlsx: FileCategory.EXCEL,
  xls: FileCategory.EXCEL,
  csv: FileCategory.EXCEL,
  
  jpg: FileCategory.IMAGE,
  jpeg: FileCategory.IMAGE,
  png: FileCategory.IMAGE,
  webp: FileCategory.IMAGE,
  gif: FileCategory.IMAGE,
  svg: FileCategory.IMAGE,
  
  mp4: FileCategory.VIDEO,
  webm: FileCategory.VIDEO,
  ogg: FileCategory.VIDEO,
  mov: FileCategory.VIDEO,
  
  mp3: FileCategory.AUDIO,
  wav: FileCategory.AUDIO,
  
  json: FileCategory.CODE,
  js: FileCategory.CODE,
  ts: FileCategory.CODE,
  vue: FileCategory.CODE,
  html: FileCategory.CODE,
  css: FileCategory.CODE,
  txt: FileCategory.CODE,
  md: FileCategory.CODE
}
