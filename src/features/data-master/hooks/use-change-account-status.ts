import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import { activeSchedulesOf } from "@/features/data-master/api"
import { getErrorMessage } from "@/lib/api"
import type { AccountStatus } from "@/types/data-master"

function useChangeAccountStatus({
  queryKey,
  shortName,
  change,
  onBlocked,
}: {
  queryKey: readonly unknown[]
  shortName: string
  change: (status: AccountStatus) => Promise<unknown>
  onBlocked: (activeSchedules: number) => void
}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: change,
    networkMode: "always",
    onSuccess: (_, next) => {
      void queryClient.invalidateQueries({ queryKey })
      toast.success(
        next === "nonaktif"
          ? `${shortName} dinonaktifkan`
          : `${shortName} aktif kembali`
      )
    },
    onError: (error) => {
      const schedules = activeSchedulesOf(error)
      if (schedules !== null) onBlocked(schedules)
      else
        toast.error("Status gagal diubah", {
          description: getErrorMessage(error),
        })
    },
  })
}

export { useChangeAccountStatus }
