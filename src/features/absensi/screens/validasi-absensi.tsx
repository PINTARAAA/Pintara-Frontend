import { useQuery } from "@tanstack/react-query"
import { ClipboardCheckIcon } from "lucide-react"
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
import { attendanceQuery } from "@/features/absensi/api"
import { RiwayatTable } from "@/features/absensi/components"
import type { AttendanceSession } from "@/types/absensi"
import { firstName, formatWeekdayDate } from "@/lib/format"
import {
  ExpandableList,
  NotificationButton,
} from "@/features/dashboard/components"

import { useUnreadNotifications } from "@/features/notifikasi/hooks"

type TabValue = "perlu-validasi" | "riwayat"

const PENDING_HINT =
  "Periksa kehadiran setiap sesi. Sesi yang disetujui akan dihitung pada rekap honor tutor."

const STATUS_LABEL = {
  sudah_divalidasi: "sudah divalidasi",
  keberatan: "keberatan",
  belum_divalidasi: "belum divalidasi",
} as const

function historySummary(items: AttendanceSession[]) {
  const parts = (Object.keys(STATUS_LABEL) as (keyof typeof STATUS_LABEL)[])
    .map((status) => ({
      count: items.filter((item) => item.status === status).length,
      label: STATUS_LABEL[status],
    }))
    .filter((part) => part.count > 0)
    .map((part) => `${part.count} ${part.label}`)
  return `${items.length} sesi, ${parts.join(", ")}.`
}

function ValidasiAbsensi() {
  const unreadNotifications = useUnreadNotifications()
  const [params, setParams] = useSearchParams()
  const tab: TabValue =
    params.get("tab") === "riwayat" ? "riwayat" : "perlu-validasi"
  const query = useQuery(attendanceQuery())
  const data = query.data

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
          <TabsList className="w-full border-b border-grayscale-border-default *:-mb-px lg:w-100">
            <TabsTrigger value="perlu-validasi">
              Perlu Validasi
              {data && data.pending.length > 0 && (
                <TabsCount>{data.pending.length}</TabsCount>
              )}
            </TabsTrigger>
            <TabsTrigger value="riwayat">Riwayat</TabsTrigger>
          </TabsList>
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
                  <p className="text-caption leading-normal text-grayscale-text-caption">
                    {historySummary(data.history)}
                    <span className="hidden lg:inline">
                      {" "}
                      Pilih tanggal untuk melihat rincian sesi.
                    </span>
                  </p>
                  <RiwayatTable
                    items={data.history}
                    showStudent={data.multipleStudents}
                  />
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
