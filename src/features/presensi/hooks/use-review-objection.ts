import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router"

import { toast } from "@/components"
import { attendanceErrorCode, reviewObjection } from "@/features/presensi/api"
import { getErrorMessage, queryKeys } from "@/lib/api"

function useReviewObjection({
  sessionId,
  start,
  end,
  note,
  backTo,
}: {
  sessionId: string
  start: string | null
  end: string | null
  note: string
  backTo: string
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (corrected: boolean) =>
      reviewObjection(
        sessionId,
        corrected
          ? { corrected: true, actualStart: start!, actualEnd: end!, note }
          : { corrected: false, note }
      ),
    networkMode: "always",
    onSuccess: (_, corrected) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.presensi.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifikasi.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
      toast.success(
        corrected ? "Koreksi tersimpan" : "Data tutor dipertahankan",
        {
          description:
            "Hasil tinjauan terkirim ke tutor dan wali. Presensi siap diverifikasi final.",
        }
      )
      navigate(backTo, { replace: true })
    },
    onError: (error) => {
      if (attendanceErrorCode(error) === "already_filled") {
        toast.error("Keberatan sudah ditinjau", {
          description: "Status terbaru ditampilkan.",
        })
        void queryClient.invalidateQueries({ queryKey: queryKeys.presensi.all })
        navigate(backTo, { replace: true })
        return
      }
      toast.error("Hasil tinjauan gagal disimpan", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })
}

export { useReviewObjection }
