import { addDays, setHours, setMinutes, startOfDay } from "date-fns"

export function at(daysFromToday: number, hour: number, minute = 0) {
  return setMinutes(
    setHours(addDays(startOfDay(new Date()), daysFromToday), hour),
    minute
  )
}
