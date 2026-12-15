import { differenceInCalendarDays, format, isToday } from "date-fns"
import { id as localeId } from "date-fns/locale"

import type { CorrectionChanges, TutorSession } from "@/types/presensi"
import { formatTimeRange, formatWeekdayDate } from "@/lib/format"

export const sessionTitle = (s: Pick<TutorSession, "subject" | "student">) =>
  `${s.subject}, ${s.student.name}`

export const monthName = (date: Date) =>
  format(date, "MMMM", { locale: localeId })

export const formatLongDate = (date: Date) =>
  format(date, "EEEE, d MMM yyyy", { locale: localeId })

export function overdueDays(session: TutorSession, now = new Date()) {
  return Math.max(0, differenceInCalendarDays(now, session.start))
}

export function formatToFill(session: TutorSession) {
  const range = formatTimeRange(session.start, session.end)
  return isToday(session.start)
    ? `Hari ini, ${range}`
    : `${formatWeekdayDate(session.start)}, ${range}`
}

const CHANGE_LABEL: Record<keyof CorrectionChanges, string> = {
  held: "Status sesi",
  actualStart: "Jam mulai",
  actualEnd: "Jam selesai",
  studentPresent: "Kehadiran siswa",
  topic: "Materi",
  notes: "Catatan",
  cancelReason: "Alasan tidak terlaksana",
}

const CHANGE_ORDER = (
  Object.keys(CHANGE_LABEL) as (keyof CorrectionChanges)[]
).filter((key) => key !== "studentPresent")

function changeValue(key: keyof CorrectionChanges, value: unknown): string {
  if (key === "held") return value ? "Terlaksana" : "Tidak terlaksana"
  if (key === "studentPresent") return value ? "Hadir" : "Tidak hadir"
  const text = String(value ?? "").trim()
  return text || "(dikosongkan)"
}

export function describeChanges(changes: CorrectionChanges) {
  return CHANGE_ORDER.filter((key) => changes[key] !== undefined).map(
    (key) => [CHANGE_LABEL[key], changeValue(key, changes[key])] as const
  )
}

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
