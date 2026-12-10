import { z } from "zod"

import { DECLINE_REASONS } from "@/features/penawaran/lib"
import type { DeclineReason } from "@/types/penawaran"

export const NOTE_MAX = 500

const REASON_VALUES = DECLINE_REASONS.map((r) => r.value) as [
  DeclineReason,
  ...DeclineReason[],
]

export const createDeclineSchema = (reasonMessage: string) =>
  z
    .object({
      reason: z.enum(REASON_VALUES, { error: reasonMessage }),
      note: z
        .string()
        .trim()
        .max(NOTE_MAX, `Catatan maksimal ${NOTE_MAX} karakter.`),
    })
    .refine((v) => v.reason !== "lainnya" || v.note.length > 0, {
      path: ["note"],
      message: "Jelaskan alasannya bila memilih Lainnya.",
    })

export const recordDeclinedSchema = createDeclineSchema(
  "Pilih alasan tutor menolak."
)
export const tutorDeclineSchema = createDeclineSchema(
  "Pilih alasan Anda menolak."
)

export type DeclineForm = z.infer<typeof recordDeclinedSchema>
