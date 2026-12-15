import { isPast } from "date-fns"

import { STATUS_MAP } from "@/lib/constants"
import type { AttendanceSession, SessionStatus } from "@/types/absensi"

export type SessionDisplayStatus =
  SessionStatus | "terjadwal" | "tidak_terlaksana"

export const DISPLAY_STATUS_LABEL: Record<SessionDisplayStatus, string> = {
  sudah_divalidasi: STATUS_MAP.presensi.sudah_divalidasi.label,
  keberatan: STATUS_MAP.presensi.keberatan.label,
  belum_divalidasi: STATUS_MAP.presensi.belum_divalidasi.label,
  terjadwal: "Terjadwal",
  tidak_terlaksana: "Tidak terlaksana",
}

export function displayStatusOf(
  session: AttendanceSession
): SessionDisplayStatus {
  if (session.cancelReason) return "tidak_terlaksana"
  if (!isPast(session.end)) return "terjadwal"
  return session.status
}
