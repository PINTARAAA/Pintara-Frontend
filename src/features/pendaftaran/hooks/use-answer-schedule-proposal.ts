import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import {
  acceptScheduleProposal,
  declineScheduleProposal,
  isProposalAnsweredError,
  registrationStatusQuery,
} from "@/features/pendaftaran/api"
import { getErrorMessage, queryKeys } from "@/lib/api"

function useAnswerScheduleProposal({
  registrationId,
  queryId,
  note,
  onAnswered,
}: {
  registrationId: string
  queryId?: string
  note: string
  onAnswered: () => void
}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (accept: boolean) =>
      accept
        ? acceptScheduleProposal(registrationId)
        : declineScheduleProposal(registrationId, note),
    networkMode: "always",
    onSuccess: (result, accept) => {
      queryClient.setQueryData(
        registrationStatusQuery(queryId).queryKey,
        result
      )
      void queryClient.invalidateQueries({
        queryKey: queryKeys.pendaftaran.all,
      })
      onAnswered()
      toast.success(
        accept ? "Usulan jadwal diterima" : "Usulan jadwal ditolak",
        {
          description: accept
            ? "Pengelola LBB akan mencarikan tutor untuk jadwal baru ini."
            : "Pengelola LBB akan menghubungi Anda untuk pilihan lain.",
        }
      )
    },
    onError: (error) => {
      if (isProposalAnsweredError(error)) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.pendaftaran.statusAll,
        })
        toast.warning("Usulan sudah dijawab", {
          description: "Status terbaru sedang dimuat.",
        })
        return
      }
      toast.error("Jawaban gagal dikirim", {
        description: getErrorMessage(error),
      })
    },
  })
}

export { useAnswerScheduleProposal }
