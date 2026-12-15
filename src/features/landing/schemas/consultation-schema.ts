import { z } from "zod"

import { isValidPhone } from "@/lib/format"

export const MESSAGE_MAX = 500

export const consultationSchema = z.object({
  parentName: z.string().trim().min(1, "Nama wajib diisi."),
  whatsapp: z
    .string()
    .trim()
    .min(1, "No. WhatsApp wajib diisi.")
    .refine(
      isValidPhone,
      "Format No. WhatsApp tidak valid. Contoh: 0812-3456-7890"
    ),
  email: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || z.email().safeParse(v).success,
      "Format email tidak valid. Contoh: nama@email.com"
    ),
  studentLevel: z.string(),
  subjectIds: z.array(z.string()),
  district: z.string(),
  message: z
    .string()
    .max(MESSAGE_MAX, `Pesan maksimal ${MESSAGE_MAX} karakter.`),
})

export type ConsultationInput = z.infer<typeof consultationSchema>
