import { useMutation, useQueryClient } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { useNavigate } from "react-router"

import { ConfirmDialog, toast } from "@/components"
import {
  countSkipped,
  isAlreadyGeneratedError,
  issueBills,
} from "@/features/keuangan/api"
import { getErrorMessage } from "@/lib/api"
import type { IssueBillsResult } from "@/types/keuangan"

/*
 * #42 · Terbitkan tagihan satu bulan (POST /pengelola/tagihan/terbitkan).
 * Belum ada frame Figma. Dibuka dari panel Tagihan Siswa: tombol utama saat
 * periode masih kosong, tautan "Tagihkan siswa yang belum" setelah terbit
 * (penerbitan idempoten per siswa, jadi aman diulang untuk siswa baru).
 *
 * Hasil:
 *   - ada tagihan dibuat  → sukses + rincian siswa yang dilewati
 *   - tidak ada yang dibuat → peringatan + alasannya (tautan Atur tarif
 *     bila ada siswa tanpa tarif)
 *   - 409 already_generated → tidak ada tagihan baru. Sisa BUG-09: BE juga
 *     membalas 409 bila sebagian siswa lain tidak punya sesi/tarif, tanpa
 *     alasannya, jadi pesannya tidak mengklaim semua siswa sudah tertagih
 */
const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })

function skippedSummary(result: IssueBillsResult) {
  const counts = countSkipped(result)
  return [
    counts.sudah_ada > 0 && `${counts.sudah_ada} siswa sudah ditagih`,
    counts.tidak_ada_sesi > 0 &&
      `${counts.tidak_ada_sesi} siswa tidak punya sesi di bulan ini`,
    counts.tarif_belum_diisi > 0 &&
      `${counts.tarif_belum_diisi} siswa belum punya tarif`,
  ]
    .filter(Boolean)
    .join(", ")
}

function IssueBillsDialog({
  month,
  open,
  onOpenChange,
}: {
  month: Date
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const label = monthLabel(month)

  const issue = useMutation({
    mutationFn: () => issueBills(month),
    networkMode: "always",
    onSuccess: (result) => {
      onOpenChange(false)
      void queryClient.invalidateQueries({ queryKey: ["laporan-keuangan"] })
      const skipped = skippedSummary(result)
      const openTariffs = countSkipped(result).tarif_belum_diisi > 0 && {
        action: {
          label: "Atur tarif",
          onClick: () => navigate("/pengelola/laporan-keuangan/tarif"),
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
      onOpenChange(false)
      if (isAlreadyGeneratedError(error)) {
        void queryClient.invalidateQueries({ queryKey: ["laporan-keuangan"] })
        toast.info("Tidak ada tagihan baru", {
          description: `Siswa yang sudah punya tagihan ${label} dilewati. Bila masih ada siswa yang belum tertagih, periksa tarif dan jadwalnya.`,
          action: {
            label: "Atur tarif",
            onClick: () => navigate("/pengelola/laporan-keuangan/tarif"),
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

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      tone="default"
      showDismiss={false}
      title={`Terbitkan tagihan ${label}?`}
      description={`Tagihan dibuat untuk setiap siswa dengan les aktif: sesi yang terjadwal di ${label} dikali tarif per sesi. Siswa yang sudah punya tagihan periode ini dilewati, dan wali menerima notifikasi.`}
      confirmLabel="Terbitkan"
      onConfirm={async () => {
        await issue.mutateAsync().catch(() => undefined)
      }}
    />
  )
}

export { IssueBillsDialog }
