export const CHANGE_REASONS = {
  wali: [],
  tutor: [
    "Ada jadwal kuliah",
    "Ada keperluan keluarga",
    "Kurang sehat",
    "Kendala transportasi",
    "Bentrok dengan jadwal lain",
  ],
} as const satisfies Record<"wali" | "tutor", readonly string[]>
