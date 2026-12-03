import { useQuery } from "@tanstack/react-query"
import { ClipboardCheckIcon, ClockIcon } from "lucide-react"
import { Link } from "react-router"

import {
  Link as TextLink,
  TabScreen,
  StatusBadge,
  DataState,
  ListItem,
} from "@/components"
import {
  DashboardSection,
  ExpandableList,
  NotificationButton,
} from "@/features/dashboard/components"

import { useTutorUnreadNotifications } from "@/features/notifikasi/api"
import { tutorSessionsQuery } from "@/features/presensi/api"
import { getErrorMessage } from "@/lib/api"
import { formatToFill, sessionTitle } from "@/features/presensi/lib"
import { formatTimeRange, formatWeekdayDate } from "@/lib/format"

/*
 * T2 · Presensi (tab tutor) · Figma "Presensi / Daftar" dan "Presensi / Kosong"
 *
 * Perlu diisi (sesi sudah dimulai, belum dipresensi; ketuk → form) ·
 * Nanti hari ini (belum bisa diisi) · Sudah diisi (badge status validasi
 * wali; tautan "Status presensi" ke T3).
 *
 * Desktop (≥ lg, frame "Presensi / Daftar (Desktop)" dan "- Kosong
 * (Desktop)"): halaman putih, Page header "Presensi" (lonceng di sidebar);
 * Perlu diisi + Nanti hari ini di kolom utama (jarak 32), Sudah diisi 420px
 * di kanan (jarak 40). Kosong: kartu Data state di tengah halaman.
 *
 * Tiap bagian hanya menampilkan PREVIEW baris pertama; sisanya dibuka lewat
 * "Lihat selengkapnya" · "Ringkas" agar halaman tidak perlu digulir panjang
 * (tambahan di luar Figma).
 */
const PREVIEW = 3
function Presensi() {
  const query = useQuery(tutorSessionsQuery())
  const data = query.data
  const unread = useTutorUnreadNotifications()

  return (
    <TabScreen
      title="Presensi"
      action={<NotificationButton to="/tutor/notifikasi" unread={unread} />}
      desktopHeader="page"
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
        <div className="flex flex-1 flex-col gap-ns-2xl lg:grid lg:content-start lg:items-start lg:gap-x-ns-4xl wide:content-normal wide:grid-cols-[minmax(0,1fr)_420px]">
          {data.toFill.length + data.laterToday.length === 0 ? (
            <div className="flex flex-1 flex-col justify-center gap-ns-l wide:col-span-2">
              <DataState
                state="empty"
                icon={<ClipboardCheckIcon />}
                title="Tidak ada jadwal les hari ini"
                description="Presensi bisa diisi saat ada sesi les yang terjadwal."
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
            <div className="flex flex-col gap-ns-2xl lg:gap-ns-3xl">
              {data.toFill.length > 0 && (
                <DashboardSection title="Perlu diisi">
                  <ExpandableList
                    preview={PREVIEW}
                    items={data.toFill}
                    renderItem={(s) => (
                      <ListItem
                        key={s.id}
                        icon={<ClipboardCheckIcon />}
                        title={sessionTitle(s)}
                        description={formatToFill(s)}
                        chevron
                        render={<Link to={`/tutor/presensi/${s.id}`} />}
                      />
                    )}
                  />
                </DashboardSection>
              )}
              {data.laterToday.length > 0 && (
                <DashboardSection title="Nanti hari ini">
                  <ExpandableList
                    preview={PREVIEW}
                    items={data.laterToday}
                    renderItem={(s) => (
                      <ListItem
                        key={s.id}
                        icon={<ClockIcon />}
                        title={sessionTitle(s)}
                        description={`${formatTimeRange(s.start, s.end)} · bisa diisi setelah sesi dimulai`}
                      />
                    )}
                  />
                </DashboardSection>
              )}
            </div>
          )}

          {data.filled.length > 0 && (
            <DashboardSection
              title="Sudah diisi"
              action={{
                label: "Status presensi",
                to: "/tutor/presensi/status",
              }}
            >
              <ExpandableList
                preview={PREVIEW}
                items={data.filled}
                renderItem={(s) => (
                  <ListItem
                    key={s.id}
                    icon={<ClipboardCheckIcon />}
                    title={sessionTitle(s)}
                    description={formatWeekdayDate(s.start)}
                    badge={
                      s.record && (
                        <StatusBadge
                          category="presensi"
                          status={s.record.validation}
                        />
                      )
                    }
                    render={<Link to={`/tutor/presensi/status/${s.id}`} />}
                  />
                )}
              />
            </DashboardSection>
          )}
        </div>
      ) : null}
    </TabScreen>
  )
}

export { Presensi }
