import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import { calculateHonor } from "@/features/keuangan/api"
import { getErrorMessage, queryKeys } from "@/lib/api"
import { formatRupiah } from "@/lib/format"

function useCalculateHonor() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (month: Date) => calculateHonor(month),
    networkMode: "always",
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.honor.all })
      toast.success("Rekap honor dihitung", {
        description: `${result.tutors} tutor · total ${formatRupiah(result.total)}.`,
      })
    },
    onError: (error) =>
      toast.error("Rekap gagal dihitung", {
        description: getErrorMessage(error),
      }),
  })
}

export { useCalculateHonor }
