import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"

import { formatDateLong, formatDateRange } from "@/lib/format"
import type {
  ChangeRequest,
  ChangeRequestStatus,
  ChangeRole,
  WaliStopRequest,
} from "@/types/jadwal"
import { WEEKDAYS } from "@/lib/constants"

export const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1)

const dayMonth = (date: Date) => format(date, "d MMM", { locale: localeId })

export function formatScope(
  request: Pick<ChangeRequest, "scope" | "effectiveDate" | "from">
) {
  return request.scope === "seterusnya"
    ? `Seterusnya, mulai ${dayMonth(request.effectiveDate)}`
    : `Sesi ${WEEKDAYS[request.from.weekday]}, ${dayMonth(request.effectiveDate)} saja`
}

export function formatChangeTitle(request: ChangeRequest) {
  const from = WEEKDAYS[request.from.weekday]
  const to = WEEKDAYS[request.to.weekday]
  if (request.from.startTime === request.to.startTime) {
    return `${from} ke ${to}, ${request.to.startTime}`
  }
  if (from === to) {
    return `${from}, ${request.from.startTime} ke ${request.to.startTime}`
  }
  return `${from} ${request.from.startTime} ke ${to} ${request.to.startTime}`
}

export const CHANGE_STATUS_LABEL: Record<ChangeRequestStatus, string> = {
  ditinjau_pengelola: "Menunggu persetujuan Pengelola",
  konfirmasi_tutor: "Menunggu konfirmasi tutor",
  konfirmasi_wali: "Menunggu konfirmasi wali",
  disetujui: "Disetujui",
  ditolak: "Ditolak",
}

export const counterpartOf = (
  request: Pick<ChangeRequest, "initiatedByRole">
): ChangeRole => (request.initiatedByRole === "wali" ? "tutor" : "wali")

export const awaitsConfirmationFrom = (
  request: Pick<ChangeRequest, "status" | "initiatedByRole">,
  role: ChangeRole
) => counterpartOf(request) === role && request.status === `konfirmasi_${role}`

export function changeStatusLabelFor(
  request: Pick<ChangeRequest, "status" | "initiatedByRole">,
  viewer: ChangeRole
) {
  return awaitsConfirmationFrom(request, viewer)
    ? "Perlu konfirmasi Anda"
    : CHANGE_STATUS_LABEL[request.status]
}

export function formatWeekRange(from: Date, to: Date) {
  const opts = { locale: localeId }
  if (from.getFullYear() !== to.getFullYear()) {
    return `${format(from, "d MMM yyyy", opts)} – ${format(to, "d MMM yyyy", opts)}`
  }
  if (from.getMonth() !== to.getMonth()) {
    return `${format(from, "d MMM", opts)} – ${format(to, "d MMM yyyy", opts)}`
  }
  return `${from.getDate()}–${format(to, "d MMM yyyy", opts)}`
}

export function joinDays(days: string[]) {
  if (days.length <= 2) return days.join(" dan ")
  return `${days.slice(0, -1).join(", ")}, dan ${days.at(-1)}`
}

export const STOP_TYPE_LABEL: Record<WaliStopRequest["type"], string> = {
  berhenti: "Berhenti les",
  cuti: "Cuti sementara",
}

export const STOP_STATUS_LABEL: Record<WaliStopRequest["status"], string> = {
  menunggu: "Menunggu keputusan Pengelola",
  disetujui: "Disetujui",
  ditolak: "Ditolak",
}

export function formatStopPeriod(
  r: Pick<WaliStopRequest, "type" | "effectiveFrom" | "until">
) {
  return r.type === "cuti" && r.until
    ? formatDateRange(r.effectiveFrom, r.until)
    : `Mulai ${formatDateLong(r.effectiveFrom)}`
}

export function formatStopTitle(r: WaliStopRequest) {
  return r.type === "cuti" && r.until
    ? `Cuti, ${formatDateRange(r.effectiveFrom, r.until)}`
    : `Berhenti, mulai ${formatDateLong(r.effectiveFrom)}`
}
