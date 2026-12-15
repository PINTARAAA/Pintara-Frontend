import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { useFormContext, useWatch } from "react-hook-form"

import {
  sessionTypesQuery,
  subjectsForLevel,
  subjectsQuery,
} from "@/features/master-data"
import {
  levelOfGrade,
  type PendaftaranInput,
} from "@/features/pendaftaran/schemas"

/**
 * Pilihan mata pelajaran dan jenis sesi dari master data. Mapel disaring
 * menurut jenjang kelas yang dipilih; pilihan lama yang tidak berlaku lagi
 * setelah kelas diganti dibuang agar tidak ditolak server.
 */
function useNeedsOptions() {
  const { control, getValues, setValue } = useFormContext<PendaftaranInput>()
  const grade = useWatch({ control, name: "grade" })
  const subjectsResult = useQuery(subjectsQuery())
  const sessionTypesResult = useQuery(sessionTypesQuery())

  const subjects = React.useMemo(
    () =>
      subjectsForLevel(
        subjectsResult.data ?? [],
        grade ? levelOfGrade(grade) : undefined
      ),
    [subjectsResult.data, grade]
  )
  const sessionTypes = React.useMemo(
    () => (sessionTypesResult.data ?? []).filter((type) => type.isActive),
    [sessionTypesResult.data]
  )

  React.useEffect(() => {
    if (!subjectsResult.data) return
    const selected = getValues("subjectIds")
    const allowed = new Set(subjects.map((subject) => subject.id))
    const kept = selected.filter((id) => allowed.has(id))
    if (kept.length !== selected.length) {
      setValue("subjectIds", kept, { shouldValidate: true })
    }
  }, [subjects, subjectsResult.data, getValues, setValue])

  return {
    subjects,
    sessionTypes,
    isPending: subjectsResult.isPending || sessionTypesResult.isPending,
    isError: subjectsResult.isError || sessionTypesResult.isError,
    refetch: () => {
      void subjectsResult.refetch()
      void sessionTypesResult.refetch()
    },
  }
}

export { useNeedsOptions }
