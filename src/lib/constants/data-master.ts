import type { Level } from "@/types/data-master"

export const LEVELS: Level[] = ["SD", "SMP", "SMA"]
export const DAYS = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
] as const
export const DISTRICTS = [
  "Arosbaya",
  "Bangkalan",
  "Burneh",
  "Kamal",
  "Socah",
] as const
export const SERVICE_RADIUS_KM = 5

export const LEVEL_GRADES: Record<Level, string> = {
  SD: "kelas 1–6",
  SMP: "kelas 7–9",
  SMA: "kelas 10–12",
}

/** Nama hari menurut indeks `Date.getDay()` (0 = Minggu). */
export const WEEKDAYS = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
] as const
