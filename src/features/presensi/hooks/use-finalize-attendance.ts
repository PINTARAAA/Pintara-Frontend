import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import { finalizeAttendance } from "@/features/presensi/api"
import { monthName } from "@/features/presensi/lib"
import { getErrorMessage, queryKeys } from "@/lib/api"

function useFinalizeAttendance(month: Date | undefined) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => finalizeAttendance(month ?? new Date()),
    networkMode: "always",
    onSuccess: (count) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.presensi.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifikasi.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
      toast.success(`${count} presensi terverifikasi final`, {
        description: `Rekap honor ${monthName(month ?? new Date())} siap dihitung.`,
      })
    },
    onError: (error) =>
      toast.error("Verifikasi gagal", {
        description: getErrorMessage(error),
      }),
  })
}

export { useFinalizeAttendance }
