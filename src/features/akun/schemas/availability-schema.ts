import { z } from "zod"

const minutes = (t: string) => {
  const [h, m] = t.split(".").map(Number)
  return h * 60 + m
}

export const availabilitySchema = z
  .object({
    days: z.array(z.string()).min(1, "Pilih minimal satu hari."),
    availableFrom: z.string().min(1, "Pilih jam mulai."),
    availableUntil: z.string().min(1, "Pilih jam selesai."),
    subjectIds: z
      .array(z.string())
      .min(1, "Pilih minimal satu mata pelajaran."),
    levels: z.array(z.string()).min(1, "Pilih minimal satu jenjang."),
  })
  .refine(
    (v) =>
      !v.availableFrom ||
      !v.availableUntil ||
      minutes(v.availableUntil) > minutes(v.availableFrom),
    {
      path: ["availableUntil"],
      message: "Jam selesai harus setelah jam mulai.",
    }
  )
