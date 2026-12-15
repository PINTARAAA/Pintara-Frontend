import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"

export const formatSessionDate = (date: Date) =>
  format(date, "EEE, d MMM yyyy", { locale: localeId })

export const formatSessionTitle = (subject: string, start: Date) =>
  `${subject} pada ${formatSessionDate(start)}`

export const RATING_LABELS = [
  "Sangat kurang",
  "Kurang",
  "Cukup",
  "Baik",
  "Sangat baik",
]
