import * as React from "react"
import { type UseQueryResult } from "@tanstack/react-query"
import { formatDistanceToNowStrict } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { GraduationCapIcon, SearchIcon } from "lucide-react"
import { Link } from "react-router"

import {
  Badge,
  DataState,
  DataTable,
  ListItem,
  StatusBadge,
  type FilterValues,
  createDataTableColumnHelper,
} from "@/components"
import { formatDayMonth } from "@/lib/format"
import type { Offer, OfferList } from "@/types/penawaran"

/*
 * P4 · Penawaran · Figma "Penawaran / Daftar"
 *
 * Belum dikirim (tutor sudah dipilih di P3) → Menunggu konfirmasi tutor
 * (ketuk → detail, catat jawaban) → Riwayat (badge Diterima/Ditolak +
 * alasan) dalam satu tabel berkolom Status. Ketuk baris → layar sesuai
 * tahap (buat penawaran / detail penawaran).
 *
 * Sumber GET /pengelola/penawaran mengembalikan tiga kelompok; pencarian,
 * filter status, sorting, dan paginasi dikerjakan di klien.
 */
const LES = "/pengelola/les"

/* Singkatan mapel di riwayat yang padat: "Bahasa Inggris" → "B. Inggris" */
const shortSubject = (s: string) => s.replace(/^Bahasa /, "B. ")

/* "2 jam lalu" · "kemarin" */
const ago = (date: Date) =>
  `${formatDistanceToNowStrict(date, { locale: localeId })} lalu`

type Phase = "belum_dikirim" | "menunggu_konfirmasi" | "diterima" | "ditolak"

const PHASE_LABEL: Record<Phase, string> = {
  belum_dikirim: "Belum dikirim",
  menunggu_konfirmasi: "Menunggu konfirmasi",
  diterima: "Diterima",
  ditolak: "Ditolak",
}

type Row = {
  key: string
  student: string
  tutor: string
  subjects: string
  phase: Phase
  /* teks waktu ringkas */
  when: string
  href: string
}

const penawaranColumn = createDataTableColumnHelper<Row>()

const columns = penawaranColumn.columns([
  penawaranColumn.accessor("student", {
    header: "Siswa × Tutor",
    cell: ({ row }) => (
      <Link
        to={row.original.href}
        className="font-bold text-primary-text-primary hover:underline"
      >
        {row.original.student} × {row.original.tutor}
      </Link>
    ),
  }),
  penawaranColumn.accessor("subjects", { header: "Mata pelajaran" }),
  penawaranColumn.accessor("phase", {
    header: "Status",
    cell: ({ row }) =>
      row.original.phase === "belum_dikirim" ? (
        <Badge tone="info">{PHASE_LABEL.belum_dikirim}</Badge>
      ) : (
        <StatusBadge
          category="penawaran_tutor"
          status={row.original.phase}
        />
      ),
  }),
  penawaranColumn.accessor("when", { header: "Waktu" }),
])

function buildRows(data: OfferList): Row[] {
  const unsent: Row[] = data.unsent.map(({ registration: r, tutorName }) => ({
    key: `unsent:${r.id}`,
    student: r.student.name,
    tutor: tutorName,
    subjects: r.needs.subjects.join(", "),
    phase: "belum_dikirim",
    when: "Belum dikirim",
    href: `${LES}/penawaran/${r.id}/buat`,
  }))

  const offerRow = (o: Offer): Row => ({
    key: `offer:${o.id}`,
    student: o.student.name,
    tutor: o.tutor.name,
    subjects: o.subjects.map(shortSubject).join(", "),
    phase: o.status,
    when:
      o.status === "menunggu_konfirmasi"
        ? `dikirim ${ago(o.sentAt)}`
        : formatDayMonth(o.answeredAt ?? o.sentAt),
    href: `${LES}/penawaran/${o.id}`,
  })

  return [...unsent, ...data.waiting.map(offerRow), ...data.history.map(offerRow)]
}

function OffersPanel({ query }: { query: UseQueryResult<OfferList> }) {
  const [search, setSearch] = React.useState("")
  const [phase, setPhase] = React.useState("")

  const rows = React.useMemo(
    () => (query.data ? buildRows(query.data) : []),
    [query.data]
  )

  const needle = search.trim().toLowerCase()
  const filtered = rows.filter(
    (r) =>
      (!phase || r.phase === phase) &&
      (!needle ||
        r.student.toLowerCase().includes(needle) ||
        r.tutor.toLowerCase().includes(needle) ||
        r.subjects.toLowerCase().includes(needle))
  )
  const isFiltering = Boolean(needle || phase)

  const filterValues: FilterValues = { status: phase }

  return (
    <DataTable
      key={`${needle}:${phase}`}
      columns={columns}
      data={filtered}
      getRowId={(r) => r.key}
      manualPagination={false}
      manualSorting={false}
      defaultPageSize={8}
      pageSizeOptions={[8, 16, 24, 48]}
      itemLabel="penawaran"
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Cari nama siswa, tutor, atau mata pelajaran"
      filters={[
        {
          id: "status",
          label: "Status",
          options: (Object.keys(PHASE_LABEL) as Phase[]).map((p) => ({
            value: p,
            label: PHASE_LABEL[p],
          })),
        },
      ]}
      filterValues={filterValues}
      onFilterChange={(values) =>
        setPhase(typeof values.status === "string" ? values.status : "")
      }
      filterTitle="Filter penawaran"
      isLoading={query.isPending}
      isError={query.isError}
      onRetry={() => query.refetch()}
      emptyState={
        <DataState
          state="empty"
          icon={isFiltering ? <SearchIcon /> : <GraduationCapIcon />}
          title={
            isFiltering ? "Penawaran tidak ditemukan" : "Belum ada penawaran"
          }
          description={
            isFiltering
              ? "Tidak ada penawaran yang cocok dengan pencarian atau filter."
              : "Penawaran ke tutor akan muncul di sini setelah Anda mencocokkan siswa."
          }
          action={
            isFiltering
              ? {
                  label: "Hapus pencarian & filter",
                  onClick: () => {
                    setSearch("")
                    setPhase("")
                  },
                }
              : undefined
          }
        />
      }
      renderListItem={(r) => (
        <ListItem
          key={r.key}
          title={`${r.student} × ${r.tutor}`}
          description={`${r.subjects} · ${r.when}`}
          badge={
            r.phase === "belum_dikirim" ? (
              <Badge tone="info">{PHASE_LABEL.belum_dikirim}</Badge>
            ) : (
              <StatusBadge category="penawaran_tutor" status={r.phase} />
            )
          }
          chevron
          render={<Link to={r.href} />}
        />
      )}
    />
  )
}

export { OffersPanel }
