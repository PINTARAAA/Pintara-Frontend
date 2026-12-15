import type { TutorHonorSummary } from "@/types/keuangan"

export const needsConfirmation = (h: TutorHonorSummary) =>
  h.status !== "belum_bayar" && !h.confirmedAt

export function summarizeHonors(items: TutorHonorSummary[]) {
  return {
    total: items.reduce((sum, h) => sum + h.total, 0),
    paid: items.reduce((sum, h) => sum + h.paidAmount, 0),
    toConfirm: items.filter(needsConfirmation).length,
  }
}
