import * as React from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { addDays, isBefore, startOfDay } from "date-fns"

import { toast } from "@/components"
import { saveSchedule, scheduleConflictOf } from "@/features/jadwal-les/api"
import { useGoBack } from "@/hooks"
import { getErrorMessage, queryKeys } from "@/lib/api"
import { addMinutesToTime } from "@/lib/format"
import type {
  Conflict,
  Pair,
  ScheduleDraft,
  ScheduleSession,
} from "@/types/jadwal-les"

type Errors = Partial<Record<string, string>>

function useScheduleForm({
  draft,
  onSaved,
}: {
  draft: ScheduleDraft
  onSaved: (pair: Pair) => void
}) {
  const queryClient = useQueryClient()
  const goBack = useGoBack()
  const [sessions, setSessions] = React.useState<ScheduleSession[]>(
    draft.sessions
  )
  const [effectiveFrom, setEffectiveFrom] = React.useState<Date | null>(
    draft.effectiveFrom
  )
  const [errors, setErrors] = React.useState<Errors>({})
  const [conflict, setConflict] = React.useState<Conflict | null>(null)
  const tomorrow = addDays(startOfDay(new Date()), 1)

  const update = (index: number, patch: Partial<ScheduleSession>) => {
    setSessions((list) =>
      list.map((s, i) => {
        if (i !== index) return s
        const next = { ...s, ...patch }
        if (patch.start)
          next.end = addMinutesToTime(
            patch.start,
            draft.sessionType.durationMinutes
          )
        return next
      })
    )
    if (conflict?.index === index) setConflict(null)
    setErrors((e) => ({ ...e, [`${index}`]: undefined }))
  }

  const validate = () => {
    const next: Errors = {}
    sessions.forEach((s, i) => {
      if (!s.subjectId || !s.day || !s.start || !s.end) {
        next[`${i}`] = "Lengkapi mata pelajaran, hari, dan jam."
      } else if (s.end <= s.start) {
        next[`${i}`] = "Jam selesai harus setelah jam mulai."
      }
    })
    if (!effectiveFrom) next.effective = "Pilih tanggal mulai berlaku."
    else if (isBefore(effectiveFrom, tomorrow))
      next.effective = "Mulai berlaku paling cepat besok."
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const save = useMutation({
    mutationFn: () =>
      saveSchedule({
        draft,
        sessions,
        effectiveFrom: effectiveFrom ?? tomorrow,
      }),
    networkMode: "always",
    onSuccess: (pair) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.jadwalLes.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
      onSaved(pair)
    },
    onError: (error) => {
      const found = scheduleConflictOf(error)
      if (found) {
        setConflict(found)
        window.scrollTo({ top: 0, behavior: "smooth" })
        return
      }
      toast.error("Jadwal gagal disimpan", {
        description: `${getErrorMessage(error)} Isian Anda tetap tersimpan.`,
      })
    },
  })

  const chooseEffectiveFrom = (date: Date | null) => {
    setEffectiveFrom(date)
    setErrors((e) => ({ ...e, effective: undefined }))
  }

  return {
    sessions,
    effectiveFrom,
    chooseEffectiveFrom,
    errors,
    conflict,
    tomorrow,
    update,
    validate,
    save,
    goBack,
  }
}

export { useScheduleForm }
