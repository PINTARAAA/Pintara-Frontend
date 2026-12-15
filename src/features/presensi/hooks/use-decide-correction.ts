import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import {
  decideCorrection,
  presensiConflictMessage,
} from "@/features/presensi/api"
import { getErrorMessage, queryKeys } from "@/lib/api"
import type { CorrectionDecision } from "@/types/presensi"

function useDecideCorrection({
  correctionId,
  note,
  onDecided,
}: {
  correctionId: string
  note: string
  onDecided: () => void
}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (decision: CorrectionDecision["decision"]) =>
      decideCorrection(correctionId, { decision, note }),
    networkMode: "always",
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.presensi.all })
      toast.success(
        updated.status === "disetujui"
          ? "Koreksi disetujui"
          : "Koreksi ditolak",
        {
          description:
            updated.status === "disetujui"
              ? "Presensi diperbarui dan menunggu validasi ulang wali."
              : "Tutor mendapat notifikasi keputusan ini.",
        }
      )
      onDecided()
    },
    onError: (error) => {
      const conflict = presensiConflictMessage(error)
      void queryClient.invalidateQueries({
        queryKey: queryKeys.presensi.correctionAll,
      })
      toast.error("Keputusan gagal disimpan", {
        description: conflict ?? getErrorMessage(error),
      })
    },
  })
}

export { useDecideCorrection }
