import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { SearchIcon, UserIcon } from "lucide-react"
import { Link, useNavigate, useSearchParams } from "react-router"

import {
  DataTable,
  DetailScreen,
  StatusBadge,
  DataState,
  ListItem,
  Tabs,
  TabsContent,
  TabsCount,
  TabsList,
  TabsTrigger,
  createDataTableColumnHelper,
} from "@/components"
import { accountsQuery } from "@/features/manajemen-akun/api"
import type {
  AccountList,
  AccountRole,
  AccountRow,
} from "@/types/manajemen-akun"
import { cn } from "@/lib/styles"

/*
 * P10 · Manajemen Akun · Figma "Manajemen Akun / Daftar".
 *
 * Tab Wali · Tutor · Pengelola dengan jumlah → tabel (desktop) / daftar kartu
 * (mobile) berisi kolom Akun · Email · (Siswa tertaut, khusus Wali) · Status,
 * dengan pencarian & paginasi dari Data Table. Tombol + → Tambah Akun (peran
 * mengikuti tab). Disimpan di ?peran=…&q=….
 *
 * Pencarian diproses server (query BE). Paginasi & sorting di klien karena
 * `GET /pengelola/akun` mengembalikan seluruh item per peran; saat BE menambah
 * page/limit/sort, cukup hapus `manualPagination`/`manualSorting`.
 *
 * Desktop (Figma "Manajemen Akun / Daftar (Desktop)"): Page header tanpa
 * tautan kembali dengan tombol Tambah Akun; tab di subheader.
 */
const ROLES: { value: AccountRole; label: string }[] = [
  { value: "wali", label: "Wali" },
  { value: "tutor", label: "Tutor" },
  { value: "pengelola", label: "Pengelola" },
]

const accountColumn = createDataTableColumnHelper<AccountRow>()

function buildColumns(role: AccountRole) {
  return accountColumn.columns([
    accountColumn.accessor("name", {
      header: "Akun",
      cell: ({ row }) => (
        <Link
          to={`/pengelola/akun/${row.original.id}`}
          className="font-bold text-primary-text-primary hover:underline"
        >
          {row.getValue("name")}
        </Link>
      ),
    }),
    accountColumn.accessor("email", {
      header: "Email",
      cell: ({ row }) => (
        <span className="break-all">{row.getValue("email")}</span>
      ),
    }),
    ...(role === "wali"
      ? [
          accountColumn.accessor("students", {
            header: "Siswa tertaut",
            cell: ({ row }) => {
              const students = row.getValue("students") as number
              return students > 0
                ? `${students} siswa`
                : "belum tertaut"
            },
          }),
        ]
      : []),
    accountColumn.accessor("status", {
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge category="akun" status={row.original.status} />
      ),
    }),
  ])
}

/* Kartu mobile: email + info siswa tertaut (hanya wali) */
function describe(a: AccountRow) {
  if (a.role !== "wali") return a.email
  return `${a.email} · ${a.students > 0 ? `${a.students} siswa tertaut` : "belum tertaut ke siswa"}`
}

function ManajemenAkun() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const role =
    ROLES.find((r) => r.value === params.get("peran"))?.value ?? "wali"
  const query = params.get("q") ?? ""
  const list = useQuery({
    ...accountsQuery(role, query),
    placeholderData: keepPreviousData,
  })

  const update = (next: { peran?: string; q?: string }) => {
    const merged = { peran: next.peran ?? role, q: next.q ?? query }
    const search = new URLSearchParams()
    if (merged.peran !== "wali") search.set("peran", merged.peran)
    if (merged.q.trim()) search.set("q", merged.q.trim())
    setParams(search, { replace: true })
  }

  return (
    <Tabs
      value={role}
      onValueChange={(v) => update({ peran: v as string })}
      className="contents"
    >
      <DetailScreen
        title="Manajemen Akun"
        backLabel={null}
        desktopHeader="page"
        desktopWidth="wide"
        subheader={
          <TabsList className="border-grayscale-border-default -mb-ns-m w-full border-b *:-mb-px lg:mb-0 lg:w-105">
            {ROLES.map((r) => (
              <TabsTrigger key={r.value} value={r.value}>
                {r.label}
                {/* Figma "Manajemen Akun / Kosong": counter 0 disembunyikan */}
                {(list.data?.counts[r.value] ?? 0) > 0 && (
                  <TabsCount>{list.data?.counts[r.value]}</TabsCount>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        }
      >
        {ROLES.map((r) => (
          <TabsContent key={r.value} value={r.value} className="flex flex-col">
            <AccountTable
              /* Kembali ringkas saat tab atau kata kunci berubah */
              key={`${r.value}:${query}`}
              role={r.value}
              data={list.data}
              busy={list.isPlaceholderData}
              pending={list.isPending}
              error={list.error}
              onRetry={() => list.refetch()}
              query={query}
              onSearchChange={(q) => update({ q })}
              onAdd={() =>
                navigate(`/pengelola/akun/tambah?peran=${r.value}`)
              }
            />
          </TabsContent>
        ))}
      </DetailScreen>
    </Tabs>
  )
}

function AccountTable({
  role,
  data,
  busy,
  pending,
  error,
  onRetry,
  query,
  onSearchChange,
  onAdd,
}: {
  role: AccountRole
  data: AccountList | undefined
  busy: boolean
  pending: boolean
  error: unknown
  onRetry: () => void
  query: string
  onSearchChange: (value: string) => void
  onAdd: () => void
}) {
  const searching = !!query.trim()

  return (
    <div
      aria-busy={busy}
      className={cn("flex flex-col transition-opacity", busy && "opacity-60")}
    >
      <DataTable
        columns={buildColumns(role)}
        data={data?.items ?? []}
        getRowId={(a) => a.id}
        manualPagination={false}
        manualSorting={false}
        defaultPageSize={8}
        pageSizeOptions={[8, 16, 24, 48]}
        itemLabel="akun"
        searchValue={query}
        onSearchChange={onSearchChange}
        searchPlaceholder="Cari nama, email, atau username"
        onAdd={onAdd}
        addLabel="Tambah Akun"
        isLoading={pending}
        isError={!!error}
        onRetry={onRetry}
        emptyState={
          <DataState
            state="empty"
            icon={searching ? <SearchIcon /> : <UserIcon />}
            title={searching ? "Akun tidak ditemukan" : "Belum ada akun"}
            description={
              searching
                ? "Tidak ada akun yang cocok dengan nama, email, atau username tersebut."
                : "Akun yang Anda buat akan muncul di sini."
            }
            action={
              searching
                ? { label: "Hapus pencarian", onClick: () => onSearchChange("") }
                : undefined
            }
          />
        }
        renderListItem={(a) => (
          <ListItem
            key={a.id}
            icon={<UserIcon />}
            title={a.name}
            description={<span className="break-all">{describe(a)}</span>}
            badge={
              a.status === "nonaktif" ? (
                <StatusBadge category="akun" status="nonaktif" />
              ) : undefined
            }
            chevron
            render={<Link to={`/pengelola/akun/${a.id}`} />}
          />
        )}
      />
    </div>
  )
}

/* Error layar penuh hanya sebelum ada data; setelahnya DataTable menangani */
export { ManajemenAkun }
