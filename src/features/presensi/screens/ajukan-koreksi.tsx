import { useQuery } from "@tanstack/react-query"
import { useNavigate, useParams } from "react-router"

import { DataState, DetailScreen } from "@/components"
import { isNotFoundError, tutorSessionQuery } from "@/features/presensi/api"
import { CorrectionForm } from "@/features/presensi/components"
import { getErrorMessage } from "@/lib/api"

function AjukanKoreksi() {
  const { sessionId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(tutorSessionQuery(sessionId))
  const session = query.data
  const record = session?.record
  const blocked = !record
    ? "Presensi sesi ini belum diisi."
    : record.finalAt
      ? "Presensi sudah final dan tidak bisa dikoreksi lagi."
      : record.correction?.status === "menunggu"
        ? "Pengajuan koreksi sebelumnya masih menunggu keputusan Pengelola LBB."
        : null

  if (session && record && !blocked) {
    return <CorrectionForm session={session} record={record} />
  }

  return (
    <DetailScreen
      title="Ajukan Koreksi"
      desktopHeader="page"
      backLabel="Detail Presensi"
      backTo={`/tutor/presensi/status/${sessionId}`}
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat presensi…" />
      ) : query.isError ? (
        <DataState
          state={isNotFoundError(query.error) ? "empty" : "error"}
          title={
            isNotFoundError(query.error)
              ? "Presensi tidak ditemukan"
              : "Presensi gagal dimuat"
          }
          description={getErrorMessage(query.error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <DataState
          state="empty"
          title="Koreksi tidak bisa diajukan"
          description={blocked ?? undefined}
          action={{
            label: "Kembali ke Detail Presensi",
            onClick: () =>
              navigate(`/tutor/presensi/status/${sessionId}`, {
                replace: true,
              }),
          }}
        />
      )}
    </DetailScreen>
  )
}

export { AjukanKoreksi }
