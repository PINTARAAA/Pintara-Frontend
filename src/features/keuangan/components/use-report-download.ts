import { useMutation } from "@tanstack/react-query"
import { useSearchParams } from "react-router"

import { toast } from "@/components"
import { generateReport } from "@/features/keuangan/api"
import type { ReportFile } from "@/types/keuangan"

/*
 * Unduh laporan keuangan langsung (tanpa sheet pilihan): periode yang sedang
 * dilihat, jenis "lengkap" (semua rincian), format Excel (.xlsx). File
 * langsung diunduh begitu BE selesai menyusunnya; toast berhasil memberi
 * aksi "Unduh lagi", toast gagal memberi aksi "Coba lagi".
 * Tambahkan ?unduh=gagal pada URL untuk menguji toast gagal.
 */

/* "1,2 MB" atau "84 KB" (laporan dari BE sering di bawah 1 MB) */
const fileSize = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB`
    : `${Math.max(1, Math.round(bytes / 1024)).toLocaleString("id-ID")} KB`

function saveReport(file: ReportFile) {
  const link = document.createElement("a")
  link.href = file.url
  link.download = file.name
  link.click()
}

function useReportDownload() {
  const [params] = useSearchParams()
  const simulateFailure = params.get("unduh") === "gagal"

  const mutation = useMutation({
    mutationFn: (month: Date) =>
      generateReport(
        { month, type: "lengkap", format: "xlsx" },
        { simulateFailure }
      ),
    networkMode: "always",
    onSuccess: (file) => {
      saveReport(file)
      toast.success("Laporan diunduh", {
        description: `${file.name} (${fileSize(file.size)})`,
        action: { label: "Unduh lagi", onClick: () => saveReport(file) },
        duration: 8000,
      })
    },
    onError: (_, month) =>
      toast.error("Laporan gagal dibuat", {
        description: "Terjadi kendala saat menyusun file. Data Anda aman.",
        action: { label: "Coba lagi", onClick: () => mutation.mutate(month) },
        duration: 8000,
      }),
  })

  return {
    download: (month: Date) => mutation.mutate(month),
    isPending: mutation.isPending,
  }
}

export { useReportDownload }
