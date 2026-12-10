import { SearchIcon } from "lucide-react"

import { FilterBar, Input } from "@/components"
import type { MasterFilter } from "@/types/data-master"
import { ALL, useDebouncedSearch } from "@/features/data-master/hooks"
import { DISTRICTS } from "@/lib/constants"

type FilterKey = "mapel" | "lokasi" | "status"

function MasterFilters({
  searchLabel,
  subjects,
  filter,
  onChange,
}: {
  searchLabel: string
  subjects: readonly string[]
  filter: MasterFilter
  onChange: (patch: Partial<Record<"q" | FilterKey, string>>) => void
}) {
  return (
    <div className="flex flex-col gap-ns-m lg:gap-ns-l wide:flex-row wide:items-center">
      <SearchField
        label={searchLabel}
        value={filter.query ?? ""}
        onCommit={(q) => onChange({ q })}
      />
      <FilterBar
        className="lg:min-w-0"
        sheetTitle="Filter"
        filters={[
          {
            id: "mapel",
            label: "Mata pelajaran",
            value: filter.subject ?? ALL,
            defaultValue: ALL,
            options: [
              { value: ALL, label: "Semua" },
              ...subjects.map((s) => ({ value: s, label: s })),
            ],
          },
          {
            id: "lokasi",
            label: "Lokasi",
            value: filter.district ?? ALL,
            defaultValue: ALL,
            options: [
              { value: ALL, label: "Semua" },
              ...DISTRICTS.map((d) => ({ value: d, label: `Kec. ${d}` })),
            ],
            searchPlaceholder: "Cari kecamatan…",
          },
          {
            id: "status",
            label: "Status",
            value: filter.status ?? ALL,
            defaultValue: ALL,
            options: [
              { value: ALL, label: "Semua" },
              { value: "aktif", label: "Aktif" },
              { value: "nonaktif", label: "Nonaktif" },
            ],
          },
        ]}
        onChange={(patch) =>
          onChange(patch as Partial<Record<FilterKey, string>>)
        }
      />
    </div>
  )
}

function SearchField({
  label,
  value,
  onCommit,
}: {
  label: string
  value: string
  onCommit: (value: string) => void
}) {
  const { draft, setDraft } = useDebouncedSearch(value, onCommit)

  return (
    <div className="relative wide:w-90 wide:shrink-0">
      <Input
        type="search"
        aria-label={label}
        placeholder={label}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        className="pr-12"
      />
      <SearchIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-ns-l size-5 -translate-y-1/2 text-grayscale-text-body"
      />
    </div>
  )
}

export { MasterFilters }
