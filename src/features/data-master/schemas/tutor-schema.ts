import { z } from "zod"

import { isValidPhone } from "@/lib/format"

const required = (message: string) => z.string().trim().min(1, message)
const minutes = (t: string) => {
  const [h, m] = t.split(".").map(Number)
  return h * 60 + m
}

export const tutorSchema = z
  .object({
    name: required("Nama lengkap wajib diisi."),
    phone: required("No. WhatsApp wajib diisi.").refine(
      isValidPhone,
      "Format No. WhatsApp tidak valid. Contoh: 0812-3456-7890"
    ),
    email: required("Email wajib diisi.").email(
      "Format email tidak valid. Contoh: nama@email.com"
    ),
    education: required("Pendidikan terakhir & jurusan wajib diisi."),
    subjectIds: z
      .array(z.string())
      .min(1, "Pilih minimal satu mata pelajaran."),
    levels: z.array(z.string()).min(1, "Pilih minimal satu jenjang."),
    days: z.array(z.string()).min(1, "Pilih minimal satu hari."),
    from: z.string().min(1, "Pilih jam mulai."),
    until: z.string().min(1, "Pilih jam selesai."),
    address: required("Alamat domisili wajib diisi."),
    lat: z.number().min(-90).max(90).optional(),
    lng: z.number().min(-180).max(180).optional(),
  })
  .refine(
    (v) => !v.from || !v.until || minutes(v.until) - minutes(v.from) >= 90,
    {
      path: ["until"],
      message: "Jam selesai minimal 90 menit setelah jam mulai.",
    }
  )

export type TutorFormInput = z.infer<typeof tutorSchema>

export const EMPTY_TUTOR: TutorFormInput = {
  name: "",
  phone: "",
  email: "",
  education: "",
  subjectIds: [],
  levels: [],
  days: [],
  from: "",
  until: "",
  address: "",
  lat: undefined,
  lng: undefined,
}
