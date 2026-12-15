export const CHANGE_REASONS = {
  wali: [
    "Ada kegiatan sekolah",
    "Siswa kurang sehat",
    "Ada acara keluarga",
    "Kendala transportasi",
    "Bentrok dengan jadwal lain",
  ],
  tutor: [
    "Ada jadwal kuliah",
    "Ada keperluan keluarga",
    "Kurang sehat",
    "Kendala transportasi",
    "Bentrok dengan jadwal lain",
  ],
} as const satisfies Record<"wali" | "tutor", readonly string[]>
