import { z } from "zod"

import { REJECT_REASONS } from "@/features/verifikasi/lib"
import type { RejectReason } from "@/types/verifikasi"

export const MESSAGE_MAX = 500

export const REASON_VALUES = REJECT_REASONS.map((r) => r.value) as [
  RejectReason,
  ...RejectReason[],
]

export const rejectSchema = z.object({
  reason: z.enum(REASON_VALUES, { error: "Pilih alasan penolakan." }),
  message: z
    .string()
    .trim()
    .min(1, "Pesan untuk wali wajib diisi.")
    .max(MESSAGE_MAX, `Pesan maksimal ${MESSAGE_MAX} karakter.`),
})

export type RejectForm = z.infer<typeof rejectSchema>
