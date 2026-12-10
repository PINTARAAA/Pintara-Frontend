import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import { decideStopRequest } from "@/features/jadwal-les/api"
import { isAlreadyProcessedError } from "@/features/verifikasi/api"
import { getErrorMessage, queryKeys } from "@/lib/api"
import type { StopDecision } from "@/types/jadwal-les"

function useDecideStopRequest({
  requestId,
  note,
  backTo,
}: {
  requestId: string
  note: string
  backTo: string
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (decision: StopDecision["decision"]) =>
      decideStopRequest(requestId, { decision, note }),
    networkMode: "always",
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.jadwalLes.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifikasi.all })
      toast.success(
        updated.status === "disetujui"
          ? "Pengajuan disetujui"
          : "Pengajuan ditolak",
        {
          description:
            updated.status === "disetujui"
              ? "Sesi terkait dibatalkan. Wali dan tutor sudah diberi tahu."
              : "Wali sudah diberi tahu bahwa les tetap berjalan.",
        }
      )
      navigate(backTo, { replace: true })
    },
    onError: (error) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.jadwalLes.stopRequestAll,
      })
      if (isAlreadyProcessedError(error)) {
        toast.error("Pengajuan sudah diputuskan", {
          description: "Status terbaru ditampilkan.",
        })
        return
      }
      toast.error("Keputusan gagal disimpan", {
        description: getErrorMessage(error),
      })
    },
  })
}

export { useDecideStopRequest }
