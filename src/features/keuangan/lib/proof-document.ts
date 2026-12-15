import type { UploadStatus } from "@/components"

export type DocState = {
  file: File | null
  status: UploadStatus
  progress: number
  error: string | null
}

export const EMPTY_DOC: DocState = {
  file: null,
  status: "idle",
  progress: 0,
  error: null,
}
