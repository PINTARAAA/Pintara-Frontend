import { z } from "zod"

/**
 * Aturan isian sesi yang sama untuk isi presensi dan ajukan koreksi.
 * Nilai teks hanya dicek setelah di-trim; yang dikirim ke server tetap nilai asli.
 */
export const attendanceSessionSchema = z
  .object({
    held: z.enum(["ya", "tidak"]),
    start: z.string(),
    end: z.string(),
    topic: z.string(),
    cancelReason: z.string(),
  })
  .superRefine((value, ctx) => {
    if (value.held === "ya") {
      if (!value.start || !value.end) {
        ctx.addIssue({
          code: "custom",
          path: ["time"],
          message: "Pilih jam mulai dan selesai.",
        })
      } else if (value.end <= value.start) {
        ctx.addIssue({
          code: "custom",
          path: ["time"],
          message: "Jam selesai harus setelah jam mulai.",
        })
      }
      if (!value.topic.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["topic"],
          message: "Materi pembelajaran wajib diisi.",
        })
      }
    } else if (!value.cancelReason.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["cancelReason"],
        message: "Alasan tidak terlaksana wajib diisi.",
      })
    }
  })

export type AttendanceSessionValues = z.input<typeof attendanceSessionSchema>

export type AttendanceSessionErrors = Partial<
  Record<"time" | "topic" | "cancelReason", string>
>

export function validateAttendanceSession(
  values: AttendanceSessionValues
): AttendanceSessionErrors {
  const result = attendanceSessionSchema.safeParse(values)
  if (result.success) return {}
  const errors: AttendanceSessionErrors = {}
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof AttendanceSessionErrors
    errors[key] ??= issue.message
  }
  return errors
}
