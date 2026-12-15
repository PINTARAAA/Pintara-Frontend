import { useQuery } from "@tanstack/react-query"
import { ClipboardCheckIcon, ClockIcon } from "lucide-react"
import { isToday } from "date-fns"
import { Link, useSearchParams } from "react-router"

import {
  Badge,
  Link as TextLink,
  TabScreen,
  Tabs,
  TabsContent,
  TabsCount,
  TabsList,
  TabsTrigger,
  DataState,
  ListItem,
} from "@/components"
import {
  DashboardList,
  DashboardSection,
  NotificationButton,
} from "@/features/dashboard/components"
import { FilledTable } from "@/features/presensi/components"
import type { TutorSession } from "@/types/presensi"

import { useTutorUnreadNotifications } from "@/features/notifikasi/hooks"
import { tutorSessionsQuery } from "@/features/presensi/api"
import { getErrorMessage } from "@/lib/api"
import {
  formatToFill,
  overdueDays,
  sessionTitle,
} from "@/features/presensi/lib"
import { formatTimeRange } from "@/lib/format"

function Presensi() {
  const [params, setParams] = useSearchParams()
  const tab =
    params.get("tab") === "sudah-diisi" ? "sudah-diisi" : "perlu-diisi"
  const query = useQuery(tutorSessionsQuery())
  const data = query.data
  const unread = useTutorUnreadNotifications()

  const toFillNewestFirst = data ? [...data.toFill].reverse() : []
  const toFillCount = data ? data.toFill.length + data.laterToday.length : 0

  return (
    <Tabs
      value={tab}
      onValueChange={(value) =>
        setParams(value === "sudah-diisi" ? { tab: "sudah-diisi" } : {}, {
          replace: true,
        })
      }
      className="contents"
    >
      <TabScreen
        title="Presensi"
        action={<NotificationButton to="/tutor/notifikasi" unread={unread} />}
        desktopHeader="page"
        desktopHeaderActions={
          <TextLink
            size="sm"
            chevron
            render={<Link to="/tutor/presensi/status" />}
          >
            Status presensi
          </TextLink>
        }
        subheader={
          <TabsList className="w-full border-b border-grayscale-border-default *:-mb-px lg:w-100">
            <TabsTrigger value="perlu-diisi">
              Perlu diisi
              {data && data.toFill.length > 0 && (
                <TabsCount>{data.toFill.length}</TabsCount>
              )}
            </TabsTrigger>
            <TabsTrigger value="sudah-diisi">Sudah diisi</TabsTrigger>
          </TabsList>
        }
      >
        {query.isPending ? (
          <DataState state="loading" loadingLabel="Memuat sesi les…" />
        ) : query.isError ? (
          <DataState
            state="error"
            title="Sesi les gagal dimuat"
            description={getErrorMessage(query.error)}
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        ) : data ? (
          <>
            <TabsContent value="perlu-diisi" className="flex flex-col">
              {toFillCount === 0 ? (
                <div className="flex flex-1 flex-col justify-center gap-ns-l">
                  <DataState
                    state="empty"
                    icon={<ClipboardCheckIcon />}
                    title="Tidak ada presensi yang perlu diisi"
                    description="Presensi bisa diisi saat ada sesi les yang sudah dimulai."
                  />
                  <TextLink
                    size="sm"
                    chevron
                    className="self-center"
                    render={<Link to="/tutor/jadwal" />}
                  >
                    Lihat jadwal minggu ini
                  </TextLink>
                </div>
              ) : (
                <div className="flex flex-col gap-ns-2xl">
                  {data.toFill.length > 0 && (
                    <p className="-mb-ns-l text-caption leading-normal text-grayscale-text-caption">
                      Isi presensi setiap sesi yang sudah berlangsung agar wali
                      dapat memvalidasinya dan sesi masuk perhitungan honor.
                    </p>
                  )}
                  {data.toFill.length > 0 && (
                    <DashboardList>
                      {toFillNewestFirst.map((s) => (
                        <ToFillRow key={s.id} session={s} />
                      ))}
                    </DashboardList>
                  )}
                  {data.laterToday.length > 0 && (
                    <DashboardSection title="Nanti hari ini">
                      <DashboardList>
                        {data.laterToday.map((s) => (
                          <ListItem
                            key={s.id}
                            icon={<ClockIcon />}
                            title={sessionTitle(s)}
                            description={`${formatTimeRange(s.start, s.end)}, bisa diisi setelah sesi dimulai`}
                          />
                        ))}
                      </DashboardList>
                    </DashboardSection>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="sudah-diisi" className="flex flex-col">
              {data.filled.length > 0 ? (
                <FilledTable
                  items={data.filled}
                  note={
                    <TextLink
                      size="sm"
                      chevron
                      className="-ml-ns-2xs lg:hidden"
                      render={<Link to="/tutor/presensi/status" />}
                    >
                      Lihat status presensi
                    </TextLink>
                  }
                />
              ) : (
                <div className="flex flex-1 flex-col justify-center">
                  <DataState
                    state="empty"
                    icon={<ClipboardCheckIcon />}
                    title="Belum ada presensi"
                    description="Presensi yang sudah Anda isi akan muncul di sini."
                  />
                </div>
              )}
            </TabsContent>
          </>
        ) : null}
      </TabScreen>
    </Tabs>
  )
}

function ToFillRow({ session }: { session: TutorSession }) {
  const late = overdueDays(session)
  return (
    <ListItem
      icon={<ClipboardCheckIcon />}
      title={sessionTitle(session)}
      description={formatToFill(session)}
      badge={
        <span className="flex items-center gap-ns-l">
          {isToday(session.start) ? (
            <Badge tone="info">Hari ini</Badge>
          ) : (
            <Badge tone={late > 2 ? "error" : "warning"}>
              Terlewat {late} hari
            </Badge>
          )}
          <span className="hidden text-subtitle font-bold text-primary-text-primary lg:inline">
            Isi presensi
          </span>
        </span>
      }
      chevron
      render={<Link to={`/tutor/presensi/${session.id}`} />}
    />
  )
}

export { Presensi }
