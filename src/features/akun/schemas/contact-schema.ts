import { z } from "zod"

import { isValidPhone } from "@/lib/format"

export const contactSchema = z.object({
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
    .min(1, "Email wajib diisi.")
    .email("Format email tidak valid. Contoh: nama@email.com"),
  address: z.string().trim(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
})
