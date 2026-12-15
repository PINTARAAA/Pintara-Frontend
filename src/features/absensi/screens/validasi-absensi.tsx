import { useQuery } from "@tanstack/react-query"
import { BookOpenIcon, ClipboardCheckIcon } from "lucide-react"
import { Link, useSearchParams } from "react-router"

import {
  TabScreen,
  StatusBadge,
  DataState,
  ListItem,
  Tabs,
  TabsContent,
  TabsCount,
  TabsList,
  TabsTrigger,
} from "@/components"
import { attendanceQuery } from "@/features/absensi/api"
import { RiwayatTable } from "@/features/absensi/components"
import type { AttendanceSession } from "@/types/absensi"
import {
  firstName,
  formatShortWeekdayDate,
  formatWeekdayDate,
} from "@/lib/format"
import {
  DashboardSection,
  EmptyNote,
  ExpandableList,
  NotificationButton,
} from "@/features/dashboard/components"
import { WIDE_DESKTOP_QUERY, useMediaQuery } from "@/hooks"

import { useUnreadNotifications } from "@/features/notifikasi/hooks"

type TabValue = "perlu-validasi" | "riwayat"

const PENDING_HINT =
  "Periksa kehadiran setiap sesi. Sesi yang disetujui akan dihitung pada rekap honor tutor."

function ValidasiAbsensi() {
  const unreadNotifications = useUnreadNotifications()
  const [params, setParams] = useSearchParams()
  const tab: TabValue =
    params.get("tab") === "riwayat" ? "riwayat" : "perlu-validasi"
  const query = useQuery(attendanceQuery())
  const data = query.data
  const sideBySide = useMediaQuery(WIDE_DESKTOP_QUERY)

  const who = (s: AttendanceSession) =>
    data?.multipleStudents ? `${firstName(s.studentName)} dengan ` : ""

  const pendingList = (items: AttendanceSession[]) => (
    <ExpandableList
      items={items}
      renderItem={(session) => (
        <ListItem
          key={session.id}
          icon={<ClipboardCheckIcon />}
          title={`${session.subject} pada ${formatWeekdayDate(session.start)}`}
          description={
            <>
              <span className="block">{`${who(session)}${session.tutor.name}, ${session.topic}`}</span>
              <span className="block">{`Tutor ${session.tutorAttendance.toLowerCase()}, siswa ${session.studentAttendance.toLowerCase()}`}</span>
            </>
          }
          chevron
          render={<Link to={`/wali/absensi/${session.id}`} />}
        />
      )}
    />
  )

  const historyList = (items: AttendanceSession[]) => (
    <ExpandableList
      items={items}
      renderItem={(session) => (
        <ListItem
          key={session.id}
          title={`${session.subject} pada ${formatShortWeekdayDate(session.start)}`}
          description={`${who(session)}${session.topic}`}
          badge={<StatusBadge category="presensi" status={session.status} />}
          render={<Link to={`/wali/absensi/${session.id}`} />}
        />
      )}
    />
  )

  return (
    <Tabs
      value={tab}
      onValueChange={(value) =>
        setParams(value === "riwayat" ? { tab: "riwayat" } : {}, {
          replace: true,
        })
      }
      className="contents"
    >
      <TabScreen
        title="Validasi Absensi"
        action={
          <NotificationButton
            to="/wali/notifikasi"
            unread={unreadNotifications}
          />
        }
        desktopHeader="page"
        className="lg:pt-ns-l"
        subheader={
          sideBySide ? undefined : (
            <TabsList className="w-full border-b border-grayscale-border-default *:-mb-px lg:w-100">
              <TabsTrigger value="perlu-validasi">
                Perlu Validasi
                {data && data.pending.length > 0 && (
                  <TabsCount>{data.pending.length}</TabsCount>
                )}
              </TabsTrigger>
              <TabsTrigger value="riwayat">Riwayat</TabsTrigger>
            </TabsList>
          )
        }
      >
        {query.isPending ? (
          <DataState state="loading" loadingLabel="Memuat sesi les…" />
        ) : query.isError ? (
          <DataState
            state="error"
            title="Sesi les gagal dimuat"
            description="Periksa koneksi Anda, lalu coba lagi."
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        ) : data && sideBySide ? (
          <div className="grid grid-cols-1 items-start gap-x-ns-4xl gap-y-ns-2xl min-[100rem]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <DashboardSection title="Perlu validasi" description={PENDING_HINT}>
              {data.pending.length > 0 ? (
                pendingList(data.pending)
              ) : (
                <EmptyNote
                  variant="plain"
                  icon={<ClipboardCheckIcon />}
                  title="Semua sesi sudah divalidasi"
                  description="Sesi les baru akan muncul di sini setelah tutor mengisi presensi."
                />
              )}
            </DashboardSection>
            <DashboardSection title="Riwayat">
              {data.history.length > 0 ? (
                <RiwayatTable
                  items={data.history}
                  showStudent={data.multipleStudents}
                />
              ) : (
                <EmptyNote
                  variant="plain"
                  icon={<BookOpenIcon />}
                  title="Belum ada riwayat"
                  description="Sesi yang sudah Anda validasi akan tampil di sini."
                />
              )}
            </DashboardSection>
          </div>
        ) : data ? (
          <>
            <TabsContent value="perlu-validasi" className="flex flex-col">
              {data.pending.length > 0 ? (
                <div className="flex flex-col gap-ns-m">
                  <p className="text-caption leading-normal text-grayscale-text-caption">
                    {PENDING_HINT}
                  </p>
                  {pendingList(data.pending)}
                </div>
              ) : (
                <div className="flex flex-1 flex-col justify-center">
                  <DataState
                    state="empty"
                    icon={<ClipboardCheckIcon />}
                    title="Semua sesi sudah divalidasi"
                    description="Sesi les baru akan muncul di sini setelah tutor mengisi presensi."
                  />
                </div>
              )}
            </TabsContent>

            <TabsContent value="riwayat" className="flex flex-col">
              {data.history.length > 0 ? (
                <div className="flex flex-col gap-ns-m">
                  {historyList(data.history)}
                </div>
              ) : (
                <div className="flex flex-1 flex-col justify-center">
                  <DataState
                    state="empty"
                    icon={<ClipboardCheckIcon />}
                    title="Belum ada riwayat"
                    description="Sesi yang sudah Anda validasi akan tampil di sini."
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

export { ValidasiAbsensi }
