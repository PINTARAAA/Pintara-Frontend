import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import {
  notificationSettingsQuery,
  saveNotificationSetting,
} from "@/features/pengaturan-notifikasi/api"
import { getErrorMessage, queryKeys } from "@/lib/api"

function useToggleNotificationSetting(settingId: string) {
  const queryClient = useQueryClient()
  const key = notificationSettingsQuery().queryKey

  return useMutation({
    mutationFn: (enabled: boolean) =>
      saveNotificationSetting(settingId, { enabled }),
    networkMode: "always",
    onMutate: async (enabled) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData(key)
      queryClient.setQueryData(key, (list) =>
        list?.map((item) =>
          item.id === settingId ? { ...item, enabled } : item
        )
      )
      return { previous }
    },
    onSuccess: (updated) =>
      toast.success(
        `${updated.title} ${updated.enabled ? "diaktifkan" : "dinonaktifkan"}`
      ),
    onError: (error, __, context) => {
      queryClient.setQueryData(key, context?.previous)
      toast.error("Pengaturan gagal disimpan", {
        description: getErrorMessage(error),
      })
    },
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.pengaturanNotifikasi.all,
      }),
  })
}

export { useToggleNotificationSetting }
