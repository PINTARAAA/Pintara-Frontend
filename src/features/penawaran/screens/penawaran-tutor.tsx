import { useQuery } from "@tanstack/react-query"
import { formatDistanceToNowStrict } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { GraduationCapIcon, UsersIcon } from "lucide-react"
import { Link, useLocation } from "react-router"

import { DetailScreen, StatusBadge, DataState, ListItem } from "@/components"
import {
  DashboardList,
  DashboardSection,
} from "@/features/dashboard/components"
import { declineLabel, tutorOffersQuery } from "@/features/penawaran/api"
import type { Offer } from "@/types/penawaran"
import { getErrorMessage } from "@/lib/api"
import { formatDayMonth } from "@/lib/format"

/*
 * T8 · Penawaran Mengajar · Figma "Penawaran / Tutor - Daftar" dan
 * "Penawaran / Tutor - Kosong".
 *
 * Dibuka dari tugas "Perlu tindakan" di Beranda, baris "Penawaran mengajar"
 * di Akun (state `from: "akun"` → tautan kembali ke Akun), atau notifikasi.
 * Menunggu jawaban Anda (ketuk → detail, terima/tolak) → Riwayat penawaran
 * (badge Diterima/Ditolak + alasan).
 *
 * Desktop: Page header "← Beranda"; dua kolom, kiri Menunggu jawaban
 * mengisi sisa lebar, kanan Riwayat 420px (sama dengan P4 · Daftar).
 */
export const PENAWARAN_TUTOR = "/tutor/penawaran"

const shortSubject = (s: string) => s.replace(/^Bahasa /, "B. ")
const ago = (date: Date) =>
  `${formatDistanceToNowStrict(date, { locale: localeId })} lalu`
const studentLabel = (o: Offer) =>
  `${o.student.name} · ${o.student.grade} ${o.student.level}`

function PenawaranTutor() {
  const query = useQuery(tutorOffersQuery())
  const fromAkun =
    (useLocation().state as { from?: string } | null)?.from === "akun"

  return (
    <DetailScreen
      title="Penawaran Mengajar"
      backLabel={fromAkun ? "Akun" : "Beranda"}
      backTo={fromAkun ? "/tutor/akun" : "/"}
      desktopHeader="page"
      desktopWidth="wide"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat penawaran…" />
      ) : query.isError ? (
        <DataState
          state="error"
          title="Penawaran gagal dimuat"
          description={getErrorMessage(query.error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : query.data.waiting.length + query.data.history.length === 0 ? (
        <DataState
          state="empty"
          icon={<GraduationCapIcon />}
          title="Belum ada penawaran"
          description="Penawaran mengajar dari pengelola akan muncul di sini. Anda akan diberi tahu saat ada penawaran baru."
        />
      ) : (
        <div className="gap-ns-2xl lg:gap-ns-4xl grid lg:items-start wide:grid-cols-[minmax(0,1fr)_420px]">
          <DashboardSection title="Menunggu jawaban Anda">
            {query.data.waiting.length > 0 ? (
              <DashboardList>
                {query.data.waiting.map((o) => (
                  <ListItem
                    key={o.id}
                    icon={<UsersIcon />}
                    title={studentLabel(o)}
                    description={`${o.subjects.join(", ")} · dikirim ${ago(o.sentAt)}`}
                    chevron
                    render={<Link to={`${PENAWARAN_TUTOR}/${o.id}`} />}
                  />
                ))}
              </DashboardList>
            ) : (
              <p className="text-caption text-grayscale-text-caption leading-normal">
                Tidak ada penawaran yang menunggu jawaban Anda.
              </p>
            )}
          </DashboardSection>

          {query.data.history.length > 0 && (
            <DashboardSection title="Riwayat penawaran">
              <DashboardList>
                {query.data.history.map((o) => (
                  <HistoryItem key={o.id} offer={o} />
                ))}
              </DashboardList>
            </DashboardSection>
          )}
        </div>
      )}
    </DetailScreen>
  )
}

function HistoryItem({ offer: o }: { offer: Offer }) {
  const parts = [
    o.subjects.map(shortSubject).join(", "),
    formatDayMonth(o.answeredAt ?? o.sentAt),
    o.decline && declineLabel(o.decline.reason).toLowerCase(),
  ].filter(Boolean)

  return (
    <ListItem
      title={studentLabel(o)}
      description={parts.join(" · ")}
      badge={
        o.status !== "menunggu_konfirmasi" && (
          <StatusBadge category="penawaran_tutor" status={o.status} />
        )
      }
      render={<Link to={`${PENAWARAN_TUTOR}/${o.id}`} />}
    />
  )
}

export { PenawaranTutor }
