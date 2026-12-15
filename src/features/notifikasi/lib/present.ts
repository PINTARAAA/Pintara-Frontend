import { differenceInMinutes, format, isToday } from "date-fns"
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

export function formatWhen(date: Date, now = new Date()) {
  const minutes = differenceInMinutes(now, date)
  if (minutes < 1) return "baru saja"
  if (minutes < 60) return `${minutes} menit lalu`
  if (minutes < 180) return `${Math.floor(minutes / 60)} jam lalu`
  if (isToday(date)) return format(date, "HH.mm")
  return format(date, "d MMM", { locale: localeId })
}
