import * as React from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import {
  FilterIcon,
  MessageCircleIcon,
  SearchIcon,
  UserIcon,
  UserPlusIcon,
} from "lucide-react"
import { Link, useSearchParams } from "react-router"

import {
  TabScreen,
  DataState,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  Input,
  List,
  ListItem,
  Tabs,
  TabsCount,
  TabsList,
  TabsTrigger,
} from "@/components"
import {
  ExpandableList,
  NotificationButton,
} from "@/features/dashboard/components"

import { consultationsQuery } from "@/features/konsultasi/api"
import { gradeLabel, registrationsQuery } from "@/features/verifikasi/api"
import type {
  Level,
  PengelolaRegistration,
  RegistrationStatus,
} from "@/types/verifikasi"
import { getErrorMessage } from "@/lib/api"
import { formatDaysAgo } from "@/lib/format"
import { cn } from "@/lib/styles"
import { usePengelolaUnreadNotifications } from "@/features/notifikasi/api"

/*
 * P2 · Verifikasi Pendaftaran (tab pengelola) · Figma "Verifikasi
 * Pendaftaran / Daftar" dan "/ Kosong".
 *
 * Kolom cari (nama siswa atau wali) + tombol filter jenjang → tab Menunggu
 * (counter) · Terverifikasi · Ditolak → daftar pendaftar (ketuk → detail).
 * Tab, kata kunci, dan jenjang disimpan di ?tab=…&q=…&jenjang=….
 * Di tab Menunggu, kartu Konsultasi calon wali (temuan #44) membuka daftar
 * permintaan dari landing page beserta jumlah yang masih baru.
 *
 * Desktop (Figma "… / Daftar (Desktop)" dan "/ Kosong (Desktop)"): Page
 * header "Pendaftaran"; tab di kiri dan kolom cari + filter di kanan dalam
 * satu baris; daftar selebar konten.
 */
const TABS: { value: RegistrationStatus; param: string; label: string }[] = [
  { value: "menunggu_verifikasi", param: "menunggu", label: "Menunggu" },
  { value: "terverifikasi", param: "terverifikasi", label: "Terverifikasi" },
  { value: "ditolak", param: "ditolak", label: "Ditolak" },
]
const LEVELS: Level[] = ["SD", "SMP", "SMA"]
const ALL = "semua"

const EMPTY: Record<
  RegistrationStatus,
  { title: string; description: string }
> = {
  menunggu_verifikasi: {
    title: "Tidak ada pendaftar menunggu",
    description: "Pendaftaran baru dari wali murid akan muncul di sini.",
  },
  terverifikasi: {
    title: "Belum ada pendaftaran terverifikasi",
    description: "Pendaftaran yang Anda verifikasi akan muncul di sini.",
  },
  ditolak: {
    title: "Belum ada pendaftaran ditolak",
    description: "Pendaftaran yang Anda tolak akan muncul di sini.",
  },
}

function VerifikasiPendaftaran() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.find((t) => t.param === params.get("tab")) ?? TABS[0]
  const query = params.get("q") ?? ""
  const levelParam = params.get("jenjang")?.toUpperCase()
  const level = LEVELS.find((l) => l === levelParam)

  const unread = usePengelolaUnreadNotifications()

  const list = useQuery({
    ...registrationsQuery({ status: tab.value, query, level }),
    placeholderData: keepPreviousData,
  })

  const update = (next: { tab?: string; q?: string; jenjang?: string }) => {
    const merged = {
      tab: next.tab ?? tab.param,
      q: next.q ?? query,
      jenjang: next.jenjang ?? level?.toLowerCase() ?? ALL,
    }
    const search = new URLSearchParams()
    if (merged.tab !== TABS[0].param) search.set("tab", merged.tab)
    if (merged.q.trim()) search.set("q", merged.q.trim())
    if (merged.jenjang !== ALL) search.set("jenjang", merged.jenjang)
    setParams(search, { replace: true })
  }

  const filtered = Boolean(query.trim() || level)

  return (
    <Tabs
      value={tab.param}
      onValueChange={(value) => update({ tab: value as string })}
      className="contents"
    >
      <TabScreen
        title="Pendaftaran"
        desktopHeader="page"
        action={
          <NotificationButton to="/pengelola/notifikasi" unread={unread} />
        }
        subheader={
          <div className="gap-ns-s lg:gap-ns-2xl flex flex-col wide:flex-row wide:items-end wide:justify-between">
            <div className="gap-ns-s lg:gap-ns-m flex items-end wide:w-95">
              <SearchField value={query} onCommit={(q) => update({ q })} />
              <LevelFilter
                value={level}
                onValueChange={(v) => update({ jenjang: v })}
              />
            </div>
            <TabsList className="border-grayscale-border-default w-full border-b *:-mb-px wide:order-first wide:w-105">
              {TABS.map((t) => (
                <TabsTrigger key={t.param} value={t.param}>
                  {t.label}
                  {t.value === "menunggu_verifikasi" &&
                    (list.data?.counts.menunggu_verifikasi ?? 0) > 0 && (
                      <TabsCount>
                        {list.data?.counts.menunggu_verifikasi}
                      </TabsCount>
                    )}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        }
      >
        {tab.value === "menunggu_verifikasi" && <ConsultationEntry />}
        {list.isPending ? (
          <DataState state="loading" loadingLabel="Memuat pendaftaran…" />
        ) : list.isError ? (
          <DataState
            state="error"
            title="Pendaftaran gagal dimuat"
            description={getErrorMessage(list.error)}
            action={{ label: "Coba lagi", onClick: () => list.refetch() }}
          />
        ) : list.data.items.length > 0 ? (
          <div
            aria-busy={list.isPlaceholderData}
            className={cn(
              "gap-ns-m flex flex-col transition-opacity",
              list.isPlaceholderData && "opacity-60"
            )}
          >
            <p className="text-caption text-grayscale-text-caption leading-normal">
              {tab.value === "menunggu_verifikasi"
                ? "Diurutkan dari yang paling lama menunggu"
                : "Diurutkan dari yang terbaru"}
            </p>
            <ExpandableList
              key={params.toString()}
              items={list.data.items}
              renderItem={(r) => (
                <RegistrationItem key={r.id} registration={r} />
              )}
            />
          </div>
        ) : filtered ? (
          <DataState
            state="empty"
            icon={<SearchIcon />}
            title="Pendaftaran tidak ditemukan"
            description="Tidak ada pendaftaran yang cocok dengan pencarian atau filter jenjang."
            action={{
              label: "Hapus pencarian & filter",
              onClick: () => update({ q: "", jenjang: ALL }),
            }}
          />
        ) : (
          <DataState
            state="empty"
            icon={<UserPlusIcon />}
            {...EMPTY[tab.value]}
          />
        )}
      </TabScreen>
    </Tabs>
  )
}

/* Kartu masuk ke Konsultasi calon wali; galat cukup menyembunyikan jumlah */
function ConsultationEntry() {
  const consultations = useQuery(consultationsQuery())
  const fresh = (consultations.data ?? []).filter(
    (c) => c.status === "baru",
  ).length
  return (
    <List>
      <ListItem
        icon={<MessageCircleIcon />}
        title="Konsultasi calon wali"
        description={
          consultations.isSuccess
            ? fresh > 0
              ? `${fresh} permintaan baru perlu dihubungi`
              : "Tidak ada permintaan baru"
            : "Permintaan dari formulir konsultasi di landing page"
        }
        chevron
        render={<Link to="/pengelola/konsultasi" />}
      />
    </List>
  )
}

function RegistrationItem({
  registration: r,
}: {
  registration: PengelolaRegistration
}) {
  const when =
    r.status === "terverifikasi" && r.verifiedAt
      ? `diverifikasi ${formatDaysAgo(r.verifiedAt)}`
      : r.status === "ditolak" && r.rejection
        ? `ditolak ${formatDaysAgo(r.rejection.at)}`
        : formatDaysAgo(r.submittedAt)

  return (
    <ListItem
      icon={<UserIcon />}
      title={`${r.student.name} · ${gradeLabel(r.student)}`}
      description={`${r.needs.subjects.join(", ")} · Wali: ${r.parent.name} · ${when}`}
      chevron
      render={<Link to={`/pengelola/pendaftaran/${r.id}`} />}
    />
  )
}

/* Kolom cari: kata kunci diterapkan 300 ms setelah berhenti mengetik */
function SearchField({
  value,
  onCommit,
}: {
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
    <div className="relative min-w-0 flex-1">
      <Input
        type="search"
        aria-label="Cari nama siswa atau wali"
        placeholder="Cari nama siswa atau wali"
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

/* Tombol filter 48px: pilih jenjang, titik biru bila filter aktif */
function LevelFilter({
  value,
  onValueChange,
}: {
  value: Level | undefined
  onValueChange: (value: string) => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Filter jenjang: ${value ?? "Semua jenjang"}`}
        className="border-grayscale-border-default bg-grayscale-surface-default text-grayscale-text-body hover:border-grayscale-border-darker focus-visible:ring-primary-border-lighter data-popup-open:border-primary-border-default relative flex size-12 shrink-0 items-center justify-center rounded-(--comp-radius-md) border outline-none focus-visible:ring-2"
      >
        <FilterIcon aria-hidden="true" className="size-5" />
        {value && (
          <span
            aria-hidden="true"
            className="bg-primary-surface-default absolute top-2.5 right-2.5 size-2 rounded-full"
          />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-48">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Jenjang</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={value?.toLowerCase() ?? ALL}
            onValueChange={(v) => onValueChange(v as string)}
          >
            <DropdownMenuRadioItem value={ALL} className="min-h-12">
              Semua jenjang
            </DropdownMenuRadioItem>
            {LEVELS.map((l) => (
              <DropdownMenuRadioItem
                key={l}
                value={l.toLowerCase()}
                className="min-h-12"
              >
                {l}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { VerifikasiPendaftaran }
