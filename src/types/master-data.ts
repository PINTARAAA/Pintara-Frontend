import type { Level } from "@/types/data-master"

export type Subject = {
  id: string
  name: string
  levels: Level[]
  isActive: boolean
  sortOrder: number
}

export type SubjectInput = Pick<Subject, "name" | "levels"> & {
  isActive?: boolean
}

export type SessionType = {
  id: string
  name: string
  durationMinutes: number
  pricePerSession: number
  tutorHonorPerSession: number
  institutionFee: number
  isActive: boolean
  sortOrder: number
}

export type SessionTypeInput = Pick<
  SessionType,
  "name" | "durationMinutes" | "pricePerSession" | "tutorHonorPerSession"
> & { isActive?: boolean }

/** Ringkasan jenis sesi yang ikut di pendaftaran, penawaran, dan pasangan. */
export type SessionTypeSummary = Pick<
  SessionType,
  "id" | "name" | "durationMinutes" | "pricePerSession" | "tutorHonorPerSession"
>
