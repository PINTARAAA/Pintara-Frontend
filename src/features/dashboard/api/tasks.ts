import type { DashboardTask } from "@/types/dashboard"

/*
 * BE mengirim tugas "Perlu tindakan" tanpa atribut tampilan desktop
 * (actionLabel, primary, urgent, highlight; temuan #40). Atribut itu
 * diturunkan di sini dari `id` tugas yang stabil di ketiga dashboard.
 */
const PRESENTATION: Record<string, Pick<DashboardTask, "actionLabel" | "primary">> = {
  /* Pengelola */
  verifikasi: { actionLabel: "Verifikasi" },
  cocokkan: { actionLabel: "Cocokkan" },
  final: { actionLabel: "Verifikasi" },
  /* Pengelola & tutor */
  keberatan: { actionLabel: "Tinjau" },
  /* Tutor */
  presensi: { actionLabel: "Isi Presensi", primary: true },
  /* Wali */
  validasi: { actionLabel: "Validasi" },
  tagihan: { actionLabel: "Bayar" },
}

/* "2 tagihan · 1 lewat jatuh tempo" → deskripsi + sorotan merah */
const OVERDUE = /\s·\s(\d+) lewat jatuh tempo$/

export function presentTasks(tasks: DashboardTask[]): DashboardTask[] {
  return tasks.map((task) => {
    const presented = { ...PRESENTATION[task.id], ...task }
    const match = OVERDUE.exec(presented.description)
    if (!match || presented.highlight) return presented
    const description = presented.description.slice(0, match.index)
    /* "· 0 lewat jatuh tempo" tidak perlu ditampilkan */
    return Number(match[1]) > 0
      ? { ...presented, description, highlight: `${match[1]} lewat jatuh tempo`, urgent: true }
      : { ...presented, description }
  })
}
