import { differenceInMinutes, format, isSameDay, subDays } from "date-fns"
import { id as localeId } from "date-fns/locale"

const GREETING = /^Halo\s+[^,.]{1,60},\s*/

/** Isi notifikasi untuk tampilan: tanpa sapaan awal, tanpa "·", tanpa titik akhir. */
export function presentBody(body: string) {
  const text = body
    .replace(/\s·\s/g, ", ")
    .replace(GREETING, "")
    .replace(/[.\s]+$/, "")
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function formatStamp(date: Date) {
  return format(date, "d MMM, HH.mm", { locale: localeId })
}

/** Waktu untuk daftar kartu: relatif bila baru, lalu hari ini atau kemarin dengan jam. */
export function formatWhen(date: Date, now = new Date()) {
  const minutes = differenceInMinutes(now, date)
  if (minutes < 1) return "baru saja"
  if (minutes < 60) return `${minutes} menit lalu`
  if (minutes < 180) return `${Math.floor(minutes / 60)} jam lalu`
  if (isSameDay(date, now)) return `Hari ini, ${format(date, "HH.mm")}`
  if (isSameDay(date, subDays(now, 1))) return `Kemarin, ${format(date, "HH.mm")}`
  return formatStamp(date)
}

/** Keterangan progres dari backend, misalnya "sedang ditinjau Pengelola". */
export function statusText(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1)
}
