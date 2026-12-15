import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import {
  resendFailureReason,
  resendNotification,
} from "@/features/riwayat-notifikasi/api"
import { getErrorMessage, queryKeys } from "@/lib/api"

function useResendNotification(logId: string, onResent: () => void) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => resendNotification(logId),
    networkMode: "always",
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.riwayatNotifikasi.all,
      })
      const names = updated.recipients.map((r) => r.name).join(", ")
      toast.success("Notifikasi terkirim ulang", {
        description:
          updated.kind === "kredensial-akun"
            ? `Password sementara baru dikirim ke ${names}. Password sementara sebelumnya tidak berlaku lagi.`
            : `Status ke ${names} diperbarui menjadi Terkirim.`,
      })
      onResent()
    },
    onError: (error) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.riwayatNotifikasi.all,
      })
      const reason = resendFailureReason(error)
      toast.error("Notifikasi masih gagal terkirim", {
        description: reason
          ? `${reason}. Perbarui kontak penerima lalu kirim ulang.`
          : getErrorMessage(error),
      })
    },
  })
}

export { useResendNotification }
