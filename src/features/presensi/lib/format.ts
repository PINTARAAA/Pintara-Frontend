import { differenceInCalendarDays, format, isToday } from "date-fns"
import { id as localeId } from "date-fns/locale"

import type { CorrectionChanges, TutorSession } from "@/types/presensi"
import { formatTimeRange, formatWeekdayDate } from "@/lib/format"

/* "IPA · Dimas Pratama" */
export const sessionTitle = (s: Pick<TutorSession, "subject" | "student">) =>
  `${s.subject} · ${s.student.name}`

/* "Senin, 23 Nov 2026" */
export const formatLongDate = (date: Date) =>
  format(date, "EEEE, d MMM yyyy", { locale: localeId })

/*
 * Keterangan sesi yang perlu diisi:
 *   kemarin/sebelumnya → "Senin, 23 Nov · 16.00–17.30 · terlewat 1 hari"
 *   hari ini           → "Hari ini · 16.00–17.30"
 */
export function formatToFill(session: TutorSession, now = new Date()) {
  const range = formatTimeRange(session.start, session.end)
  if (isToday(session.start)) return `Hari ini · ${range}`
  const late = differenceInCalendarDays(now, session.start)
  return `${formatWeekdayDate(session.start)} · ${range} · terlewat ${late} hari`
}


/* ---------- Koreksi presensi (temuan #46) ---------- */

const CHANGE_LABEL: Record<keyof CorrectionChanges, string> = {
  held: "Status sesi",
  actualStart: "Jam mulai",
  actualEnd: "Jam selesai",
  studentPresent: "Kehadiran siswa",
  topic: "Materi",
  notes: "Catatan",
  cancelReason: "Alasan tidak terlaksana",
}

/*
 * `studentPresent` tidak ditampilkan: kehadiran siswa tidak lagi diisi tutor,
 * dan koreksi tidak terlaksana → terlaksana mengirimnya otomatis (`true`).
 */
const CHANGE_ORDER = (
  Object.keys(CHANGE_LABEL) as (keyof CorrectionChanges)[]
).filter((key) => key !== "studentPresent")

function changeValue(key: keyof CorrectionChanges, value: unknown): string {
  if (key === "held") return value ? "Terlaksana" : "Tidak terlaksana"
  if (key === "studentPresent") return value ? "Hadir" : "Tidak hadir"
  const text = String(value ?? "").trim()
  return text || "(dikosongkan)"
}

/* [["Materi", "Pecahan"], …] sesuai urutan isian presensi */
export function describeChanges(changes: CorrectionChanges) {
  return CHANGE_ORDER.filter((key) => changes[key] !== undefined).map(
    (key) => [CHANGE_LABEL[key], changeValue(key, changes[key])] as const
  )
}

/* Nilai saat ini untuk field yang diajukan berubah (layar pengelola) */
export function describeCurrent(
  changes: CorrectionChanges,
  current: Partial<Record<keyof CorrectionChanges, unknown>> | null
) {
  return CHANGE_ORDER.filter((key) => changes[key] !== undefined).map(
    (key) =>
      [
        CHANGE_LABEL[key],
        current ? changeValue(key, current[key]) : "–",
        changeValue(key, changes[key]),
      ] as const
  )
}
