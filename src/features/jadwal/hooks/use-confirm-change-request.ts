import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import { isChangeConflictError } from "@/features/jadwal/api"
import { capitalize, formatChangeTitle } from "@/features/jadwal/lib"
import { getErrorMessage, isApiError, queryKeys } from "@/lib/api"
import type { ChangeRequest } from "@/types/jadwal"

function useConfirmChangeRequest({
  request,
  queryKey,
  confirm,
}: {
  request: ChangeRequest
  queryKey: readonly unknown[]
  confirm: (approved: boolean) => Promise<ChangeRequest>
}) {
  const queryClient = useQueryClient()
  const initiator = request.initiatedByRole

  return useMutation({
    mutationFn: confirm,
    networkMode: "always",
    onSuccess: (updated, approved) => {
      queryClient.setQueryData(queryKey, updated)
      void queryClient.invalidateQueries({ queryKey: queryKeys.jadwal.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifikasi.all })
      toast.success(approved ? "Perubahan disetujui" : "Perubahan ditolak", {
        description: approved
          ? `Jadwal baru berlaku: ${formatChangeTitle(updated)}. ${capitalize(initiator)} sudah diberi tahu.`
          : `Jadwal lama tetap berlaku. ${capitalize(initiator)} sudah diberi tahu.`,
      })
    },
    onError: (error) => {
      void queryClient.invalidateQueries({ queryKey })
      if (isChangeConflictError(error)) {
        toast.error("Jadwal baru bentrok", {
          description:
            "Jam itu sudah terisi jadwal lain. Tolak pengajuan ini dan tuliskan jam lain di catatan.",
        })
        return
      }
      if (isApiError(error) && error.serverCode === "already_processed") {
        toast.error("Pengajuan sudah diproses", {
          description: "Status terbaru ditampilkan.",
        })
        return
      }
      toast.error("Konfirmasi gagal disimpan", {
        description: getErrorMessage(error),
      })
    },
  })
}

export { useConfirmChangeRequest }
