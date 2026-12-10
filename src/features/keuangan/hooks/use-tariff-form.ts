import * as React from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components"
import { saveTariffs, tariffsQuery } from "@/features/keuangan/api"
import { useGoBack } from "@/hooks"
import { getErrorMessage } from "@/lib/api"
import { LEVELS, TUTOR_SUBJECTS } from "@/lib/constants"
import type { Level } from "@/types/data-master"
import type { Tariff } from "@/types/keuangan"

export type Override = {
  key: string
  level: Level
  subject: string
  price: number
  saved: boolean
}

function useTariffForm(rates: Tariff[]) {
  const goBack = useGoBack("/pengelola/laporan-keuangan")
  const queryClient = useQueryClient()
  const savedLevels = React.useMemo(
    () => new Set(rates.filter((r) => !r.subject).map((r) => r.level)),
    [rates]
  )
  const [levelPrices, setLevelPrices] = React.useState<Record<Level, number>>(
    () =>
      Object.fromEntries(
        LEVELS.map((level) => [
          level,
          rates.find((r) => r.level === level && !r.subject)?.pricePerSession ??
            0,
        ])
      ) as Record<Level, number>
  )
  const [overrides, setOverrides] = React.useState<Override[]>(() =>
    rates
      .filter((r) => r.subject)
      .map((r, i) => ({
        key: `saved-${i}`,
        level: r.level,
        subject: r.subject ?? "",
        price: r.pricePerSession,
        saved: true,
      }))
  )
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const subjectOptions = React.useMemo(
    () => [
      ...new Set([
        ...TUTOR_SUBJECTS,
        ...rates.flatMap((r) => (r.subject ? [r.subject] : [])),
      ]),
    ],
    [rates]
  )

  const clearError = (key: string) =>
    setErrors((prev) => {
      if (!(key in prev)) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })

  const validate = () => {
    const next: Record<string, string> = {}
    for (const level of LEVELS) {
      if (savedLevels.has(level) && levelPrices[level] <= 0)
        next[level] = "Tarif yang sudah tersimpan tidak bisa dikosongkan."
    }
    const seen = new Set<string>()
    for (const o of overrides) {
      if (!o.subject) next[`${o.key}-subject`] = "Pilih mata pelajaran."
      else if (seen.has(`${o.level}|${o.subject.toLowerCase()}`))
        next[`${o.key}-subject`] =
          `Tarif ${o.subject} ${o.level} sudah ada di atas.`
      seen.add(`${o.level}|${o.subject.toLowerCase()}`)
      if (o.price <= 0) next[`${o.key}-price`] = "Isi tarif per sesi."
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const save = useMutation({
    mutationFn: () =>
      saveTariffs([
        ...LEVELS.filter((level) => levelPrices[level] > 0).map((level) => ({
          level,
          subject: null,
          pricePerSession: levelPrices[level],
        })),
        ...overrides.map((o) => ({
          level: o.level,
          subject: o.subject,
          pricePerSession: o.price,
        })),
      ]),
    networkMode: "always",
    onSuccess: (saved) => {
      queryClient.setQueryData(tariffsQuery().queryKey, saved)
      toast.success("Tarif tersimpan", {
        description:
          "Berlaku untuk tagihan yang diterbitkan berikutnya. Tagihan yang sudah terbit tidak berubah.",
      })
      goBack()
    },
    onError: (error) =>
      toast.error("Tarif gagal disimpan", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      }),
  })

  return {
    levelPrices,
    setLevelPrices,
    overrides,
    setOverrides,
    errors,
    clearError,
    subjectOptions,
    validate,
    save,
    goBack,
  }
}

export { useTariffForm }
