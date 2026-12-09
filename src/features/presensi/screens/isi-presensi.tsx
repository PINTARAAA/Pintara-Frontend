import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { useNavigate, useParams } from "react-router"

import { AlertBanner, Button, DataState, DetailScreen } from "@/components"
import { isNotFoundError, tutorSessionQuery } from "@/features/presensi/api"
import {
  AttendanceForm,
  AttendanceSaved,
  AttendanceSummary,
} from "@/features/presensi/components"
import { getErrorMessage } from "@/lib/api"
import { formatDateTime } from "@/lib/format"
import type { TutorSession } from "@/types/presensi"

function IsiPresensi() {
  const { sessionId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(tutorSessionQuery(sessionId))
  const [saved, setSaved] = React.useState<TutorSession | null>(null)
  const session = query.data

  if (saved) return <AttendanceSaved session={saved} />

  if (session && !session.record && session.start <= new Date()) {
    return <AttendanceForm session={session} onSaved={setSaved} />
  }

  return (
    <DetailScreen
      title="Isi Presensi"
      desktopHeader="page"
      backLabel="Presensi"
      backTo="/tutor/presensi"
      desktopWidth="form"
      className="lg:pt-ns-3xl"
      footer={
        session?.record && (
          <Button
            onClick={() => navigate(`/tutor/presensi/status/${session.id}`)}
          >
            Lihat Status Presensi
          </Button>
        )
      }
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat sesi…" />
      ) : query.isError ? (
        isNotFoundError(query.error) ? (
          <DataState
            state="empty"
            title="Sesi tidak ditemukan"
            description="Sesi ini mungkin sudah dihapus dari jadwal."
            action={{
              label: "Kembali ke Presensi",
              onClick: () => navigate("/tutor/presensi", { replace: true }),
            }}
          />
        ) : (
          <DataState
            state="error"
            title="Sesi gagal dimuat"
            description={getErrorMessage(query.error)}
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        )
      ) : session?.record ? (
        <>
          <AlertBanner
            status="warning"
            title="Presensi sesi ini sudah diisi"
            description={`Tercatat pada ${formatDateTime(session.record.submittedAt)}. Setiap sesi hanya bisa memiliki satu presensi.`}
          />
          <AttendanceSummary session={session} />
          <p className="text-caption leading-normal text-grayscale-text-caption">
            Perlu mengubah data? Buka status presensi, lalu pilih “Ajukan
            Koreksi” selama presensi belum final.
          </p>
        </>
      ) : session ? (
        <DataState
          state="empty"
          title="Sesi belum dimulai"
          description={`Presensi bisa diisi mulai ${format(session.start, "HH.mm")}.`}
          action={{
            label: "Kembali ke Presensi",
            onClick: () => navigate("/tutor/presensi", { replace: true }),
          }}
        />
      ) : null}
    </DetailScreen>
  )
}

export { IsiPresensi }
