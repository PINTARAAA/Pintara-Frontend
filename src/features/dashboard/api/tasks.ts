import type { DashboardTask } from "@/types/dashboard"

/*
 * Label tombol tugas "Perlu tindakan" (desktop). BE mengirim actionLabel,
 * primary, urgent, dan highlight untuk sebagian tugas; yang belum (mis.
 * tagihan wali dan tugas pengelola) memakai label dari `id` tugas yang stabil
 * di ketiga dashboard. Nilai dari BE selalu didahulukan.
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

export function presentTasks(tasks: DashboardTask[]): DashboardTask[] {
  return tasks.map((task) => ({ ...PRESENTATION[task.id], ...task }))
}
