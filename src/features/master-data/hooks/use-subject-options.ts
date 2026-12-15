import { useQuery } from "@tanstack/react-query"

import { subjectsQuery } from "@/features/master-data/api"

/** Mata pelajaran aktif sebagai opsi checkbox (nilai = id, label = nama). */
function useSubjectOptions() {
  const query = useQuery(subjectsQuery())
  const options = (query.data ?? [])
    .filter((subject) => subject.isActive)
    .map((subject) => ({ value: subject.id, label: subject.name }))
  return { options, isPending: query.isPending, isError: query.isError }
}

export { useSubjectOptions }
