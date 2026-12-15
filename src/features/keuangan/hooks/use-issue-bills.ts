import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import {
  countSkipped,
  isAlreadyGeneratedError,
  issueBills,
} from "@/features/keuangan/api"
import { getErrorMessage, queryKeys } from "@/lib/api"
import type { IssueBillsResult } from "@/types/keuangan"

function skippedSummary(result: IssueBillsResult) {
  const counts = countSkipped(result)
  return [
    counts.sudah_ada > 0 && `${counts.sudah_ada} siswa sudah ditagih`,
    counts.tidak_ada_sesi > 0 &&
      `${counts.tidak_ada_sesi} siswa tidak punya sesi di bulan ini`,
    counts.tarif_belum_diisi > 0 &&
      `${counts.tarif_belum_diisi} siswa belum punya tarif sesi`,
  ]
    .filter(Boolean)
    .join(", ")
}

function useIssueBills({
  month,
  label,
  onFinished,
}: {
  month: Date
  label: string
  onFinished: () => void
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => issueBills(month),
    networkMode: "always",
    onSuccess: (result) => {
      onFinished()
      void queryClient.invalidateQueries({
        queryKey: queryKeys.laporanKeuangan.all,
      })
      const skipped = skippedSummary(result)
      const openTariffs = countSkipped(result).tarif_belum_diisi > 0 && {
        action: {
          label: "Atur jenis sesi",
          onClick: () => navigate("/pengelola/laporan-keuangan/jenis-sesi"),
        },
        duration: 10_000,
      }
      if (result.created > 0) {
        toast.success(`${result.created} tagihan ${label} diterbitkan`, {
          description: `Wali menerima notifikasi tagihan.${skipped ? ` Dilewati: ${skipped}.` : ""}`,
          ...(openTariffs || {}),
        })
      } else {
        toast.warning(`Belum ada tagihan ${label} yang diterbitkan`, {
          description: skipped
            ? `${skipped.charAt(0).toUpperCase()}${skipped.slice(1)}.`
            : "Tidak ada siswa dengan les aktif.",
          ...(openTariffs || {}),
        })
      }
    },
    onError: (error) => {
      onFinished()
      if (isAlreadyGeneratedError(error)) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.laporanKeuangan.all,
        })
        toast.info("Tidak ada tagihan baru", {
          description: `Siswa yang sudah punya tagihan ${label} dilewati. Bila masih ada siswa yang belum tertagih, periksa jenis sesi dan jadwalnya.`,
          action: {
            label: "Atur jenis sesi",
            onClick: () => navigate("/pengelola/laporan-keuangan/jenis-sesi"),
          },
          duration: 10_000,
        })
      } else {
        toast.error("Tagihan gagal diterbitkan", {
          description: getErrorMessage(error),
        })
      }
    },
  })
}

export { useIssueBills }
