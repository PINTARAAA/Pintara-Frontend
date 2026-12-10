import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import {
  reviewChangeRequest,
  scheduleConflictOf,
} from "@/features/jadwal-les/api"
import { isAlreadyProcessedError } from "@/features/verifikasi/api"
import { getErrorMessage, queryKeys } from "@/lib/api"

function useReviewChangeRequest({
  requestId,
  backTo,
  approvedTitle,
  approvedDescription,
  rejectedDescription,
}: {
  requestId: string
  backTo: string
  approvedTitle: string
  approvedDescription: string
  rejectedDescription: string
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (approved: boolean) => reviewChangeRequest(requestId, approved),
    networkMode: "always",
    onSuccess: (_, approved) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.jadwalLes.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.jadwal.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifikasi.all })
      toast.success(approved ? approvedTitle : "Pengajuan ditolak", {
        description: approved ? approvedDescription : rejectedDescription,
      })
      navigate(backTo, { replace: true })
    },
    onError: (error) => {
      if (scheduleConflictOf(error)) {
        toast.error("Jadwal baru bentrok", {
          description:
            "Ada jadwal lain yang baru tersimpan. Status terbaru ditampilkan.",
        })
        void queryClient.invalidateQueries({
          queryKey: queryKeys.jadwalLes.all,
        })
        return
      }
      if (isAlreadyProcessedError(error)) {
        toast.error("Pengajuan sudah diputuskan", {
          description: "Status terbaru ditampilkan.",
        })
        void queryClient.invalidateQueries({
          queryKey: queryKeys.jadwalLes.all,
        })
        navigate(backTo, { replace: true })
        return
      }
      toast.error("Keputusan gagal disimpan", {
        description: getErrorMessage(error),
      })
    },
  })
}

export { useReviewChangeRequest }
