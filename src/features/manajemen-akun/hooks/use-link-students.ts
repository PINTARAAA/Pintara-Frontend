import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import { linkStudents } from "@/features/manajemen-akun/api"
import { getErrorMessage, queryKeys } from "@/lib/api"

function useLinkStudents({
  accountId,
  selected,
  onSaved,
}: {
  accountId: string
  selected: string[]
  onSaved: () => void
}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => linkStudents(accountId, selected),
    networkMode: "always",
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.manajemenAkun.all,
      })
      toast.success("Siswa tertaut diperbarui", {
        description: `${updated.students.length} siswa tertaut ke akun ${updated.name}.`,
      })
      onSaved()
    },
    onError: (error) =>
      toast.error("Siswa gagal ditautkan", {
        description: getErrorMessage(error),
      }),
  })
}

export { useLinkStudents }
