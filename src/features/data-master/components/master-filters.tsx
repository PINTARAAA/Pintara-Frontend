import * as React from "react"
import { SearchIcon } from "lucide-react"

import { FilterBar, Input } from "@/components"
import { DISTRICTS } from "@/lib/data/data-master"
import type { MasterFilter } from "@/types/data-master"
import { ALL } from "@/features/data-master/hooks"

type FilterKey = "mapel" | "lokasi" | "status"

/*
 * P9 · "Search & filters" pada Data Tutor / Data Siswa: kolom cari lalu
 * baris pil Mata pelajaran · Lokasi · Status (bisa digeser horizontal).
 * Nilai disimpan di ?q=…&mapel=…&lokasi=…&status=….
 *
 * Desktop (Figma "… / Daftar (Desktop)"): kolom cari 360px dan Filter
 * button dalam satu baris + "Hapus semua". Mobile: baris bisa digeser,
 * Filter toggle + Filter sheet.
 */
function MasterFilters({
  searchLabel,
  subjects,
  filter,
  onChange,
}: {
  searchLabel: string
  subjects: readonly string[]
  filter: MasterFilter
  /* Satu atau beberapa kunci sekaligus (Filter sheet menerapkan semua) */
  onChange: (patch: Partial<Record<"q" | FilterKey, string>>) => void
}) {
  return (
    <div className="gap-ns-m lg:gap-ns-l flex flex-col wide:flex-row wide:items-center">
      <SearchField
        label={searchLabel}
        value={filter.query ?? ""}
        onCommit={(q) => onChange({ q })}
      />
      {/* Mata pelajaran · Lokasi · Status → Filter button (+ Filter toggle mobile) */}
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
        onChange={(patch) => onChange(patch as Partial<Record<FilterKey, string>>)}
      />
    </div>
  )
}

/* Kolom cari: kata kunci diterapkan 300 ms setelah berhenti mengetik */
function SearchField({
  label,
  value,
  onCommit,
}: {
  label: string
  value: string
  onCommit: (value: string) => void
}) {
  const [draft, setDraft] = React.useState(value)
  const commit = React.useEffectEvent((next: string) => onCommit(next))

  /* Ikuti perubahan dari luar (mis. tombol "Hapus pencarian") */
  const [synced, setSynced] = React.useState(value)
  if (value !== synced) {
    setSynced(value)
    setDraft(value)
  }

  React.useEffect(() => {
    if (draft.trim() === value.trim()) return
    const timer = window.setTimeout(() => commit(draft), 300)
    return () => window.clearTimeout(timer)
  }, [draft, value])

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
        className="right-ns-l text-grayscale-text-body pointer-events-none absolute top-1/2 size-5 -translate-y-1/2"
      />
    </div>
  )
}

export { MasterFilters }
