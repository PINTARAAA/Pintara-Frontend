import { addDays, setHours, setMinutes, startOfDay } from "date-fns"

/*
 * Utilitas tanggal untuk data contoh yang masih tersisa di `src/lib/data`
 * (konstanta & contoh jadwal). Semua fungsi get…() sudah memanggil BE.
 */

/* Tanggal relatif terhadap hari ini, mis. at(1, 16) = besok pukul 16.00 */
export function at(daysFromToday: number, hour: number, minute = 0) {
  return setMinutes(
    setHours(addDays(startOfDay(new Date()), daysFromToday), hour),
    minute
  )
}
