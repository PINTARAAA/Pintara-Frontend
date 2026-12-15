import { z } from "zod"

export const sessionTypeSchema = z
  .object({
    name: z.string().trim().min(1, "Nama jenis sesi wajib diisi."),
    durationMinutes: z
      .number({ error: "Durasi wajib diisi." })
      .int("Durasi harus bilangan bulat.")
      .min(15, "Durasi minimal 15 menit.")
      .max(600, "Durasi maksimal 600 menit."),
    pricePerSession: z
      .number({ error: "Tarif per sesi wajib diisi." })
      .min(1, "Tarif per sesi wajib diisi."),
    tutorHonorPerSession: z
      .number({ error: "Honor tutor wajib diisi." })
      .min(1, "Honor tutor wajib diisi."),
    isActive: z.boolean(),
  })
  .refine((v) => v.tutorHonorPerSession <= v.pricePerSession, {
    path: ["tutorHonorPerSession"],
    message: "Honor tutor tidak boleh melebihi tarif per sesi.",
  })

export type SessionTypeFormInput = z.infer<typeof sessionTypeSchema>

export const EMPTY_SESSION_TYPE: SessionTypeFormInput = {
  name: "",
  durationMinutes: 90,
  pricePerSession: 0,
  tutorHonorPerSession: 0,
  isActive: true,
}
