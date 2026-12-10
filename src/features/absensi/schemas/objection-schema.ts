import { z } from "zod"

export const REASON_MAX = 500

export const objectionSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, "Alasan keberatan wajib diisi.")
    .max(REASON_MAX, `Alasan maksimal ${REASON_MAX} karakter.`),
})

export type ObjectionInput = z.infer<typeof objectionSchema>
