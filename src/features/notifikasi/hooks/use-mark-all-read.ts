import {
  useMutation,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query"

import { toast } from "@/components"

function useMarkAllRead(markAllRead: () => Promise<void>, queryKey: QueryKey) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: markAllRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey })
      toast.success("Semua notifikasi ditandai dibaca")
    },
  })
}

export { useMarkAllRead }
