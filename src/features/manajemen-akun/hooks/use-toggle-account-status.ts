import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import { setAccountStatus } from "@/features/manajemen-akun/api"
import { getErrorMessage, queryKeys } from "@/lib/api"

function useToggleAccountStatus(accountId: string, active: boolean) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () =>
      setAccountStatus(accountId, active ? "nonaktif" : "aktif"),
    networkMode: "always",
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.manajemenAkun.all,
      })
      toast.success(
        updated.status === "aktif"
          ? "Akun aktif kembali"
          : "Akun dinonaktifkan",
        {
          description:
            updated.status === "aktif"
              ? `${updated.name} bisa login lagi.`
              : `${updated.name} tidak bisa login sampai akun diaktifkan kembali.`,
        }
      )
    },
    onError: (error) =>
      toast.error("Status akun gagal diubah", {
        description: getErrorMessage(error),
      }),
  })
}

export { useToggleAccountStatus }
