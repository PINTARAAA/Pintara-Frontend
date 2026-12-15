import { z } from "zod"

import { isValidPhone } from "@/lib/format"

export const GRADE_OPTIONS = [
  ...[1, 2, 3, 4, 5, 6].map((n) => `${n} SD`),
  ...[7, 8, 9].map((n) => `${n} SMP`),
  ...[10, 11, 12].map((n) => `${n} SMA`),
] as const

export const FREQUENCY_OPTIONS = [
  { value: "1", label: "1× per minggu" },
  { value: "2", label: "2× per minggu" },
  { value: "3", label: "3× per minggu" },
] as const

export const MAX_SUBJECTS = FREQUENCY_OPTIONS.length

export const DAY_OPTIONS = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
] as const

/** Jenjang dari pilihan kelas, mis. "8 SMP" -> "SMP". */
export const levelOfGrade = (grade: string) => grade.split(" ")[1]

const required = (message: string) => z.string().trim().min(1, message)

export const pendaftaranSchema = z
  .object({
    parentName: required("Nama wali wajib diisi."),
    parentPhone: required("No. WhatsApp wali wajib diisi.").refine(
      isValidPhone,
      "Format No. WhatsApp tidak valid. Contoh: 0812-3456-7890"
    ),
    studentName: required("Nama lengkap siswa wajib diisi."),
    grade: z.string().min(1, "Pilih kelas siswa."),
    school: required("Nama sekolah wajib diisi."),
    address: required("Alamat les wajib diisi."),
    lat: z.number().min(-90).max(90).optional(),
    lng: z.number().min(-180).max(180).optional(),

    subjectIds: z
      .array(z.string())
      .min(1, "Pilih minimal satu mata pelajaran."),
    sessionTypeId: z.string().min(1, "Pilih jenis sesi."),
    frequency: z.string().min(1, "Pilih frekuensi les."),
    notes: z.string().trim().max(200, "Catatan maksimal 200 karakter."),

    days: z.array(z.string()),
    startTime: z.string().min(1, "Pilih jam mulai."),
  })
  .superRefine(
    (value, ctx) => {
      if (
        value.frequency &&
        Number(value.frequency) < value.subjectIds.length
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["frequency"],
          message: `${value.subjectIds.length} mata pelajaran butuh minimal ${value.subjectIds.length}× per minggu.`,
        })
      }
      const needed = Number(value.frequency) || 1
      if (value.days.length !== needed) {
        ctx.addIssue({
          code: "custom",
          path: ["days"],
          message:
            value.days.length < needed
              ? `Pilih ${needed} hari sesuai frekuensi les.`
              : `Frekuensi les ${needed}× per minggu, jadi pilih ${needed} hari saja.`,
        })
      }
    },
    { when: () => true }
  )

export type PendaftaranInput = z.infer<typeof pendaftaranSchema>

export const STEP_FIELDS = [
  [
    "parentName",
    "parentPhone",
    "studentName",
    "grade",
    "school",
    "address",
    "lat",
    "lng",
  ],
  ["subjectIds", "sessionTypeId", "frequency", "notes"],
  ["days", "startTime"],
  [],
] as const satisfies readonly (readonly (keyof PendaftaranInput)[])[]

export const EMPTY_PENDAFTARAN: PendaftaranInput = {
  parentName: "",
  parentPhone: "",
  studentName: "",
  grade: "",
  school: "",
  address: "",
  lat: undefined,
  lng: undefined,
  subjectIds: [],
  sessionTypeId: "",
  frequency: "",
  notes: "",
  days: [],
  startTime: "",
}
