import type { AttendanceRecord, CorrectionChanges } from "@/types/presensi"

export type CorrectionValues = {
  held: "ya" | "tidak"
  start: string
  end: string
  topic: string
  notes: string
  cancelReason: string
}

export const correctionDefaults = (
  record: AttendanceRecord
): CorrectionValues => ({
  held: record.held ? "ya" : "tidak",
  start: record.actualStart ?? "",
  end: record.actualEnd ?? "",
  topic: record.topic ?? "",
  notes: record.notes ?? "",
  cancelReason: record.cancelReason ?? "",
})

/** Field presensi yang berbeda dari data tercatat; teks dikirim setelah di-trim. */
export function correctionChanges(
  record: AttendanceRecord,
  values: CorrectionValues
): CorrectionChanges {
  const next: CorrectionChanges = {}
  const isHeld = values.held === "ya"
  if (isHeld !== record.held) next.held = isHeld
  if (isHeld) {
    if (values.start !== (record.actualStart ?? "")) {
      next.actualStart = values.start
    }
    if (values.end !== (record.actualEnd ?? "")) next.actualEnd = values.end
    if (!record.held) next.studentPresent = true
    if (values.topic.trim() !== (record.topic ?? "")) {
      next.topic = values.topic.trim()
    }
    if (values.notes.trim() !== (record.notes ?? "")) {
      next.notes = values.notes.trim()
    }
  } else if (values.cancelReason.trim() !== (record.cancelReason ?? "")) {
    next.cancelReason = values.cancelReason.trim()
  }
  return next
}
