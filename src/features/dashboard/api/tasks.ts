import type { DashboardTask } from "@/types/dashboard"

const PRESENTATION: Record<
  string,
  Pick<DashboardTask, "actionLabel" | "primary">
> = {
  verifikasi: { actionLabel: "Verifikasi" },
  cocokkan: { actionLabel: "Cocokkan" },
  final: { actionLabel: "Verifikasi" },
  keberatan: { actionLabel: "Tinjau" },
  presensi: { actionLabel: "Isi Presensi", primary: true },
  validasi: { actionLabel: "Validasi" },
  tagihan: { actionLabel: "Bayar" },
}

export function presentTasks(tasks: DashboardTask[]): DashboardTask[] {
  return tasks.map((task) => ({
    ...PRESENTATION[task.id],
    ...task,
    description: task.description.replaceAll(" · ", ", "),
  }))
}
