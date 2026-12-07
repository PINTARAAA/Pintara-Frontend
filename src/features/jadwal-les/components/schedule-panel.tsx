import { useQuery, type UseQueryResult } from "@tanstack/react-query"
import {
  CalendarIcon,
  CalendarOffIcon,
  RotateCwIcon,
  UsersIcon,
} from "lucide-react"
import { Link } from "react-router"

import { DataState, ListItem } from "@/components"
import {
  DashboardSection,
  ExpandableList,
} from "@/features/dashboard/components"
import { CHANGE_STATUS_LABEL, formatChangeTitle } from "@/features/jadwal/lib"
import {
  formatSessions,
  stopPeriod,
  stopRequestsQuery,
} from "@/features/jadwal-les/api"
import type { ScheduleBoard } from "@/types/jadwal-les"
import { getErrorMessage } from "@/lib/api"
import { formatDaysAgo, formatDayMonth } from "@/lib/format"

/*
 * P5 · Jadwal (tab Les) · Figma "Atur Jadwal / Daftar"
 *
 * [Pengajuan perubahan dari wali (W4) → tinjau] → Perlu dijadwalkan
 * (penawaran diterima di P4 → atur jadwal) → Jadwal aktif · N pasangan
 * (ketuk → ubah jadwal).
 *
 * Desktop (Figma "Atur Jadwal / Daftar (Desktop)"): dua kolom, kiri
 * (Pengajuan · Perlu dijadwalkan) mengisi sisa lebar, kanan Jadwal aktif
 * 420px, jarak 40.
 */
const BASE = "/pengelola/les/jadwal"

function SchedulePanel({ query }: { query: UseQueryResult<ScheduleBoard> }) {
  const stops = useQuery(stopRequestsQuery("menunggu"))

  if (query.isPending) {
    return <DataState state="loading" loadingLabel="Memuat jadwal…" />
  }
  if (query.isError) {
    return (
      <DataState
        state="error"
        title="Jadwal gagal dimuat"
        description={getErrorMessage(query.error)}
        action={{ label: "Coba lagi", onClick: () => query.refetch() }}
      />
    )
  }

  const { toSchedule, requests, active } = query.data

  return (
    <div className="gap-ns-2xl lg:gap-ns-4xl grid wide:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
      <div className="gap-ns-2xl flex flex-col">
        {requests.length > 0 && (
          <DashboardSection
            title="Pengajuan perubahan"
            description="Diajukan wali atau tutor; yang menunggu tinjauan perlu persetujuan Anda"
          >
            <ExpandableList
              items={requests}
              renderItem={(r) => (
                <ListItem
                  key={r.id}
                  icon={<RotateCwIcon />}
                  title={`${r.studentName} × ${r.tutor.name}`}
                  description={`${r.subject} · ${formatChangeTitle(r)} · ${
                    r.status === "ditinjau_pengelola"
                      ? `diajukan ${r.initiatedByRole} ${formatDayMonth(r.submittedAt)}`
                      : CHANGE_STATUS_LABEL[r.status]
                  }`}
                  chevron
                  render={<Link to={`${BASE}/pengajuan/${r.id}`} />}
                />
              )}
            />
          </DashboardSection>
        )}

        {/* Temuan #49 */}
        {(stops.data?.length ?? 0) > 0 && (
          <DashboardSection
            title="Pengajuan berhenti / cuti"
            description="Diajukan wali, perlu keputusan Anda"
          >
            <ExpandableList
              items={stops.data!}
              renderItem={(r) => (
                <ListItem
                  key={r.id}
                  icon={<CalendarOffIcon />}
                  title={`${r.studentName}${r.tutorName ? ` × ${r.tutorName}` : ""}`}
                  description={`${r.type === "berhenti" ? "Berhenti" : "Cuti"} · ${stopPeriod(r)} · diajukan ${formatDayMonth(r.submittedAt)}`}
                  chevron
                  render={<Link to={`/pengelola/pengajuan-berhenti/${r.id}`} />}
                />
              )}
            />
          </DashboardSection>
        )}

        <DashboardSection title="Perlu dijadwalkan">
          {toSchedule.length > 0 ? (
            <ExpandableList
              items={toSchedule}
              renderItem={(o) => (
                <ListItem
                  key={o.id}
                  icon={<UsersIcon />}
                  title={`${o.student.name} × ${o.tutor.name}`}
                  description={`${o.subjects.join(", ")} · penawaran diterima ${formatDaysAgo(o.answeredAt ?? o.sentAt)}`}
                  chevron
                  render={<Link to={`${BASE}/atur/${o.id}`} />}
                />
              )}
            />
          ) : (
            <p className="text-caption text-grayscale-text-caption leading-normal">
              Semua penawaran yang diterima tutor sudah dijadwalkan.
            </p>
          )}
        </DashboardSection>
      </div>

      <DashboardSection title={`Jadwal aktif · ${active.length} pasangan`}>
        {active.length > 0 ? (
          <ExpandableList
            items={active}
            renderItem={(p) => (
              <ListItem
                key={p.id}
                icon={<CalendarIcon />}
                title={`${p.student.name} × ${p.tutor.name}`}
                description={formatSessions(p.sessions)}
                chevron
                render={<Link to={`${BASE}/${p.id}/ubah`} />}
              />
            )}
          />
        ) : (
          <DataState
            state="empty"
            icon={<CalendarIcon />}
            title="Belum ada jadwal aktif"
            description="Jadwal les tampil di sini setelah Anda mengaturnya."
          />
        )}
      </DashboardSection>
    </div>
  )
}

export { SchedulePanel }
