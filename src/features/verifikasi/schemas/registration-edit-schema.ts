import { z } from "zod"

import { pendaftaranSchema } from "@/features/pendaftaran/schemas"

export const SALUTATION_OPTIONS = ["Bapak", "Ibu"] as const

export const registrationEditSchema = pendaftaranSchema.safeExtend({
  parentSalutation: z.enum(SALUTATION_OPTIONS, "Pilih sapaan wali."),
})

export type RegistrationEditInput = z.infer<typeof registrationEditSchema>
