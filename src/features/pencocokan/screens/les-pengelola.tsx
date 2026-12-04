import { useQuery, type UseQueryResult } from "@tanstack/react-query"
import { UserIcon, UsersIcon } from "lucide-react"
import { Link, useSearchParams } from "react-router"

import {
  TabScreen,
  DataState,
  ListItem,
  Tabs,
  TabsContent,
  TabsCount,
  TabsList,
  TabsTrigger,
} from "@/components"
import {
  ExpandableList,
  NotificationButton,
} from "@/features/dashboard/components"

import {
  scheduleBoardQuery,
  stopRequestsQuery,
} from "@/features/jadwal-les/api"
import { SchedulePanel } from "@/features/jadwal-les/components"
import { offersQuery } from "@/features/penawaran/api"
import { OffersPanel } from "@/features/penawaran/components"
import { matchingQueueQuery } from "@/features/pencocokan/api"
import { gradeLabel } from "@/features/verifikasi/api"
import type { PengelolaRegistration } from "@/types/verifikasi"
import { getErrorMessage } from "@/lib/api"
import { formatDaysAgo } from "@/lib/format"
import { usePengelolaUnreadNotifications } from "@/features/notifikasi/api"

/*
 * Les (tab pengelola) · tab Pencocokan · Penawaran · Jadwal.
 *
 * P3 · Pencocokan Tutor · Figma "Pencocokan / Daftar siswa" dan
 * "Pencocokan / Kosong": siswa terverifikasi yang belum punya tutor
 * (ketuk → pilih kandidat tutor). Tab aktif disimpan di ?tab=….
 * Tab Penawaran: P4 (OffersPanel). Tab Jadwal: P5 (SchedulePanel).
 *
 * Desktop (Figma "Pencocokan / Daftar siswa (Desktop)" dan "/ Kosong
 * (Desktop)"): Page header "Les", tab selebar 420px, daftar selebar konten.
 */
const TABS = [
  { value: "pencocokan", label: "Pencocokan" },
  { value: "penawaran", label: "Penawaran" },
  { value: "jadwal", label: "Jadwal" },
] as const
type TabValue = (typeof TABS)[number]["value"]

function LesPengelola() {
  const [params, setParams] = useSearchParams()
  const tab: TabValue =
    TABS.find((t) => t.value === params.get("tab"))?.value ?? "pencocokan"
  const queue = useQuery(matchingQueueQuery())
  const offers = useQuery(offersQuery())
  const schedule = useQuery(scheduleBoardQuery())
  const stops = useQuery(stopRequestsQuery("menunggu"))
  /* Counter tab: perlu tindakan (siswa tanpa tutor · penawaran belum selesai) */
  const counts: Partial<Record<TabValue, number>> = {
    pencocokan: queue.data?.length,
    penawaran:
      offers.data && offers.data.waiting.length + offers.data.unsent.length,
    jadwal:
      schedule.data &&
      schedule.data.toSchedule.length +
        schedule.data.requests.length +
        (stops.data?.length ?? 0),
  }

  const unread = usePengelolaUnreadNotifications()

  return (
    <Tabs
      value={tab}
      onValueChange={(value) =>
        setParams(value === "pencocokan" ? {} : { tab: value as string }, {
          replace: true,
        })
      }
      className="contents"
    >
      <TabScreen
        title="Les"
        desktopHeader="page"
        action={
          <NotificationButton to="/pengelola/notifikasi" unread={unread} />
        }
        subheader={
          <TabsList className="border-grayscale-border-default w-full border-b *:-mb-px lg:w-105">
            {TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value}>
                {t.label}
                {(counts[t.value] ?? 0) > 0 && (
                  <TabsCount>{counts[t.value]}</TabsCount>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        }
      >
        <TabsContent value="pencocokan" className="flex flex-col">
          <MatchingPanel query={queue} />
        </TabsContent>
        <TabsContent value="penawaran" className="flex flex-col">
          <OffersPanel query={offers} />
        </TabsContent>
        <TabsContent value="jadwal" className="flex flex-col">
          <SchedulePanel query={schedule} />
        </TabsContent>
      </TabScreen>
    </Tabs>
  )
}

function MatchingPanel({
  query,
}: {
  query: UseQueryResult<PengelolaRegistration[]>
}) {
  if (query.isPending) {
    return <DataState state="loading" loadingLabel="Memuat siswa…" />
  }
  if (query.isError) {
    return (
      <DataState
        state="error"
        title="Daftar siswa gagal dimuat"
        description={getErrorMessage(query.error)}
        action={{ label: "Coba lagi", onClick: () => query.refetch() }}
      />
    )
  }
  if (query.data.length === 0) {
    return (
      <DataState
        state="empty"
        icon={<UsersIcon />}
        title="Semua siswa sudah punya tutor"
        description="Siswa yang baru diverifikasi akan muncul di sini untuk dicocokkan."
      />
    )
  }

  return (
    <div className="gap-ns-m flex flex-col">
      <p className="text-caption text-grayscale-text-caption leading-normal">
        Siswa terverifikasi yang belum punya tutor
      </p>
      <ExpandableList
        items={query.data}
        renderItem={(r) => (
          <ListItem
            key={r.id}
            icon={<UserIcon />}
            title={`${r.student.name} · ${gradeLabel(r.student)}`}
            description={`${r.needs.subjects.join(", ")} · terverifikasi ${formatDaysAgo(r.verifiedAt ?? r.submittedAt)}`}
            chevron
            render={<Link to={`/pengelola/les/pencocokan/${r.id}`} />}
          />
        )}
      />
    </div>
  )
}

export { LesPengelola }
