import * as React from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import {
  invalidTemplateVariables,
  saveNotificationSetting,
  TEMPLATE_MAX,
  unknownVariables,
} from "@/features/pengaturan-notifikasi/api"
import { useGoBack } from "@/hooks"
import { getErrorMessage, queryKeys } from "@/lib/api"
import type {
  Channel,
  NotificationSetting,
  Timing,
} from "@/types/pengaturan-notifikasi"

function useSettingForm(setting: NotificationSetting) {
  const goBack = useGoBack()
  const queryClient = useQueryClient()
  const [enabled, setEnabled] = React.useState(setting.enabled)
  const [channel, setChannel] = React.useState<Channel>(setting.channel)
  const [timing, setTiming] = React.useState<Timing>(setting.timing)
  const [template, setTemplate] = React.useState(setting.template)
  const [templateError, setTemplateError] = React.useState<string | null>(null)
  const [unknown, setUnknown] = React.useState<string[]>([])
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  const validate = () => {
    const bad = unknownVariables(template, setting.variables)
    setUnknown(bad)
    const message = !template.trim()
      ? "Isi pesan wajib diisi."
      : template.length > TEMPLATE_MAX
        ? `Isi pesan maksimal ${TEMPLATE_MAX} karakter.`
        : bad.length > 0
          ? `Variabel ${bad.map((v) => `{${v}}`).join(", ")} tidak dikenal.`
          : null
    setTemplateError(message)
    return message === null
  }

  const showInvalid = (variables: string[]) => {
    setUnknown(variables)
    setTemplateError(
      `Variabel ${variables.map((v) => `{${v}}`).join(", ")} tidak dikenal.`
    )
  }

  React.useEffect(() => {
    if (unknown.length > 0) window.scrollTo({ top: 0, behavior: "smooth" })
  }, [unknown])

  const save = useMutation({
    mutationFn: () =>
      saveNotificationSetting(setting.id, {
        enabled,
        channel,
        timing,
        template,
      }),
    networkMode: "always",
    onSuccess: (saved) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.pengaturanNotifikasi.all,
      })
      toast.success("Pengaturan tersimpan", {
        description: !saved.enabled
          ? `${saved.title} tidak akan dikirim sampai diaktifkan lagi.`
          : saved.timing.kind === "setelah_sesi"
            ? `Berlaku mulai pengingat berikutnya (besok, ${saved.timing.time}).`
            : saved.timing.kind === "sebelum_sesi"
              ? "Berlaku mulai sesi berikutnya."
              : "Berlaku untuk kejadian berikutnya.",
      })
      goBack()
    },
    onError: (error) => {
      const variables = invalidTemplateVariables(error)
      if (variables) showInvalid(variables)
      else
        toast.error("Pengaturan gagal disimpan", {
          description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
        })
    },
  })

  const insertVariable = (name: string) => {
    const el = textareaRef.current
    const token = `{${name}}`
    const start = el?.selectionStart ?? template.length
    const end = el?.selectionEnd ?? template.length
    const next = template.slice(0, start) + token + template.slice(end)
    setTemplate(next)
    if (templateError) setTemplateError(null)
    requestAnimationFrame(() => {
      el?.focus()
      el?.setSelectionRange(start + token.length, start + token.length)
    })
  }

  return {
    enabled,
    setEnabled,
    channel,
    setChannel,
    timing,
    setTiming,
    template,
    setTemplate,
    templateError,
    setTemplateError,
    unknown,
    textareaRef,
    validate,
    save,
    insertVariable,
    goBack,
  }
}

export { useSettingForm }
