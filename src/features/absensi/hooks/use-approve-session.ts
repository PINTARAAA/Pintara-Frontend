import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import {
  approveSession,
  isAlreadyProcessedError,
  sessionQuery,
} from "@/features/absensi/api"
import { getErrorMessage, queryKeys } from "@/lib/api"

function useApproveSession(sessionId: string) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: () => approveSession(sessionId),
    networkMode: "always",
    onSuccess: (updated) => {
      queryClient.setQueryData(sessionQuery(sessionId).queryKey, updated)
      void queryClient.invalidateQueries({ queryKey: queryKeys.absensi.list })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
      navigate(`/wali/absensi/${sessionId}/ulasan`, { replace: true })
    },
    onError: (error) => {
      if (isAlreadyProcessedError(error)) {
        toast.error("Presensi sudah diproses", {
          description: "Status terbaru ditampilkan.",
        })
        void queryClient.invalidateQueries({ queryKey: queryKeys.absensi.all })
        void queryClient.invalidateQueries({
          queryKey: queryKeys.dashboard.all,
        })
        return
      }
      toast.error("Kehadiran gagal disetujui", {
        description: getErrorMessage(error),
      })
    },
  })
}

export { useApproveSession }
