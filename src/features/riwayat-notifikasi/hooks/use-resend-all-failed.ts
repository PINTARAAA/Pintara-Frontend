import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import { resendAllFailed } from "@/features/riwayat-notifikasi/api"
import { getErrorMessage, queryKeys } from "@/lib/api"
import type { LogFilter } from "@/types/riwayat-notifikasi"

function useResendAllFailed(filter: LogFilter) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => resendAllFailed(filter),
    networkMode: "always",
    onSuccess: ({ sent, stillFailed }) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.riwayatNotifikasi.all,
      })
      if (sent.length === 0) {
        toast.error("Notifikasi masih gagal terkirim", {
          description:
            "Kontak penerima tidak valid. Perbarui kontaknya lalu kirim ulang.",
        })
      } else {
        toast.success(
          sent.length === 1
            ? "Notifikasi terkirim ulang"
            : `${sent.length} notifikasi terkirim ulang`,
          {
            description: [
              `Status ke ${sent.join(", ")} diperbarui menjadi Terkirim.`,
              ...(stillFailed > 0
                ? [`${stillFailed} masih gagal karena kontak tidak valid.`]
                : []),
            ].join(" "),
          }
        )
      }
    },
    onError: (error) =>
      toast.error("Kirim ulang gagal", { description: getErrorMessage(error) }),
  })
}

export { useResendAllFailed }
