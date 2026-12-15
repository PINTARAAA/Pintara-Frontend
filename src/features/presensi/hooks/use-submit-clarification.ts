import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import {
  presensiConflictMessage,
  submitClarification,
  tutorSessionQuery,
} from "@/features/presensi/api"
import { getErrorMessage, queryKeys } from "@/lib/api"

function useSubmitClarification(sessionId: string, message: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => submitClarification(sessionId, message),
    networkMode: "always",
    onSuccess: (updated) => {
      queryClient.setQueryData(tutorSessionQuery(sessionId).queryKey, updated)
      void queryClient.invalidateQueries({
        queryKey: queryKeys.presensi.statusAll,
      })
      toast.success("Klarifikasi terkirim", {
        description:
          "Pengelola LBB akan mempertimbangkannya saat meninjau keberatan.",
      })
    },
    onError: (err) => {
      const conflict = presensiConflictMessage(err)
      if (conflict) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.presensi.session(sessionId),
        })
        toast.warning("Klarifikasi tidak bisa dikirim", {
          description: conflict,
        })
        return
      }
      toast.error("Klarifikasi gagal dikirim", {
        description: `${getErrorMessage(err).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })
}

export { useSubmitClarification }
