import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import {
  confirmTutorHonor,
  isNotPaidError,
  tutorHonorQuery,
} from "@/features/keuangan/api"
import { getErrorMessage, isApiError, queryKeys } from "@/lib/api"

function useConfirmHonor({
  monthParam,
  note,
  onConfirmed,
  onNoteError,
}: {
  monthParam: string
  note: string
  onConfirmed: () => void
  onNoteError: (message: string) => void
}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (received: boolean) =>
      confirmTutorHonor(monthParam, {
        received,
        note: received ? undefined : note,
      }),
    networkMode: "always",
    onSuccess: (updated, received) => {
      queryClient.setQueryData(tutorHonorQuery(monthParam).queryKey, updated)
      void queryClient.invalidateQueries({
        queryKey: queryKeys.honor.tutorList,
      })
      onConfirmed()
      toast.success(
        received ? "Honor dikonfirmasi diterima" : "Laporan selisih terkirim",
        {
          description: received
            ? undefined
            : "Pengelola LBB akan menindaklanjuti laporan Anda.",
        }
      )
    },
    onError: (err) => {
      if (isNotPaidError(err)) {
        toast.warning("Honor belum dibayarkan", {
          description:
            "Konfirmasi bisa dilakukan setelah Pengelola LBB mencatat pembayaran.",
        })
        return
      }
      if (isApiError(err) && err.fieldErrors.note) {
        onNoteError(err.fieldErrors.note)
        return
      }
      toast.error("Konfirmasi gagal dikirim", {
        description: getErrorMessage(err),
      })
    },
  })
}

export { useConfirmHonor }
