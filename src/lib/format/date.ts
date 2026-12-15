import {
  differenceInCalendarDays,
  differenceInHours,
  differenceInMinutes,
  format,
  isSameMonth,
  isSameYear,
  isToday,
  isTomorrow,
  isYesterday,
} from "date-fns"
import { id as localeId } from "date-fns/locale"

export function formatDate(date: Date) {
  return format(date, "d MMM yyyy", { locale: localeId })
}

export function formatDateLong(date: Date) {
  return format(date, "d MMMM yyyy", { locale: localeId })
}

export function formatDateTime(date: Date) {
  return format(date, "d MMM yyyy, HH.mm", { locale: localeId })
}

export function formatDateRange(from: Date, to?: Date) {
  if (!to) return `${formatDateLong(from)} – …`
  if (isSameMonth(from, to)) {
    return from.getDate() === to.getDate()
      ? formatDateLong(from)
      : `${from.getDate()}–${formatDateLong(to)}`
  }
  if (isSameYear(from, to)) {
    return `${format(from, "d MMMM", { locale: localeId })} – ${formatDateLong(to)}`
  }
  return `${formatDateLong(from)} – ${formatDateLong(to)}`
}

export function formatGreeting(now = new Date()) {
  const hour = now.getHours()
  if (hour < 11) return "Selamat pagi,"
  if (hour < 15) return "Selamat siang,"
  if (hour < 18) return "Selamat sore,"
  return "Selamat malam,"
}

export function formatRelativeDay(date: Date, now = new Date()) {
  if (isToday(date)) return "Hari ini"
  if (isTomorrow(date)) return "Besok"
  if (isYesterday(date)) return "Kemarin"
  return format(
    date,
    isSameYear(date, now) ? "EEEE, d MMM" : "EEEE, d MMM yyyy",
    {
      locale: localeId,
    }
  )
}

export function formatTimeUntil(date: Date, now = new Date()) {
  const minutes = differenceInMinutes(date, now)
  if (minutes <= 0) return "Sedang berlangsung"
  if (minutes < 60) return `${minutes} menit lagi`
  if (isToday(date)) return `${differenceInHours(date, now)} jam lagi`
  return formatRelativeDay(date, now)
}

export function formatSessionTime(start: Date, end: Date) {
  return `${format(start, "EEEE, d MMM", { locale: localeId })} pukul ${format(start, "HH.mm")}–${format(end, "HH.mm")}`
}

export function formatTimeRange(start: Date, end: Date) {
  return `${format(start, "HH.mm")}–${format(end, "HH.mm")}`
}

export function formatWeekdayDate(date: Date) {
  return format(date, "EEEE, d MMM", { locale: localeId })
}

export function formatShortWeekdayDate(date: Date) {
  return format(date, "EEE, d MMM", { locale: localeId })
}

export function formatDayMonth(date: Date) {
  return format(date, "d MMM", { locale: localeId })
}

export function formatDaysAgo(date: Date, now = new Date()) {
  const days = differenceInCalendarDays(now, date)
  if (days <= 0) return "hari ini"
  if (days === 1) return "kemarin"
  return `${days} hari lalu`
}

export function parseMonth(value: string | null) {
  if (!value || !/^\d{4}-\d{2}$/.test(value)) return undefined
  const [y, m] = value.split("-").map(Number)
  return new Date(y, m - 1, 1)
}
