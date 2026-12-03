import { z } from "zod"

import { pendaftaranSchema } from "@/features/pendaftaran/schemas"

/*
 * Perbaiki data pendaftaran (pengelola, P2) · isian sama dengan formulir
 * pendaftaran wali (W2), ditambah sapaan wali yang bisa dikoreksi manual.
 */
export const SALUTATION_OPTIONS = ["Bapak", "Ibu"] as const

export const registrationEditSchema = pendaftaranSchema.safeExtend({
  parentSalutation: z.enum(SALUTATION_OPTIONS, "Pilih sapaan wali."),
})

export type RegistrationEditInput = z.infer<typeof registrationEditSchema>
