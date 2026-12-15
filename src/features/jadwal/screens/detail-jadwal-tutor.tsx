import { useQuery } from "@tanstack/react-query"
import { format, isAfter, isToday } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Link, useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataState,
} from "@/components"
import {
  isNotFoundError,
  tutorScheduleSessionQuery,
} from "@/features/jadwal/api"
import { getErrorMessage } from "@/lib/api"
import type { TutorScheduleDetail } from "@/types/jadwal"

import { SummaryRow } from "@/features/pendaftaran/components"
import { formatTimeRange, formatWeekdayDate, toWhatsAppUrl } from "@/lib/format"

function formatWhen(start: Date, end: Date) {
  const day = isToday(start)
    ? `Hari ini, ${format(start, "EEEE d MMM", { locale: localeId })}`
    : formatWeekdayDate(start)
  return `${day}, ${formatTimeRange(start, end)}`
}

function DetailJadwalTutor() {
  const { sessionId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(tutorScheduleSessionQuery(sessionId))
  const session = query.data
  const whatsAppUrl = session ? toWhatsAppUrl(session.parent.whatsapp) : null

  return (
    <DetailScreen
      title="Detail Jadwal"
      desktopHeader="page"
      backLabel="Jadwal"
      backTo="/tutor/jadwal"
      desktopWidth="wide"
      desktopActions="header"
      desktopTitle={session && `${session.subject}, ${session.student.name}`}
      desktopDescription={session && formatWhen(session.start, session.end)}
      className="lg:pt-ns-3xl"
      footer={
        session && (
          <>
            {session.routineId && (
              <Button
                variant="secondary"
                nativeButton={false}
                render={<Link to={`/tutor/jadwal/${session.id}/ubah`} />}
              >
                Ajukan Perubahan
              </Button>
            )}
            {isAfter(session.start, new Date()) ? (
              <Button disabled>
                Presensi dibuka {format(session.start, "HH.mm")}
              </Button>
            ) : (
              <Button
                nativeButton={false}
                render={<Link to={`/tutor/presensi/${session.id}`} />}
              >
                Isi Presensi
              </Button>
            )}
          </>
        )
      }
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat jadwal…" />
      ) : query.isError ? (
        isNotFoundError(query.error) ? (
          <DataState
            state="empty"
            title="Jadwal tidak ditemukan"
            description="Sesi ini mungkin sudah dipindahkan atau dibatalkan."
            action={{
              label: "Kembali ke Jadwal",
              onClick: () => navigate("/tutor/jadwal", { replace: true }),
            }}
          />
        ) : (
          <DataState
            state="error"
            title="Jadwal gagal dimuat"
            description={getErrorMessage(query.error)}
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        )
      ) : session ? (
        <>
          <Card size="compact" className="lg:hidden">
            <CardHeader className="gap-ns-2xs">
              <CardTitle>
                {session.subject}, {session.student.name}
              </CardTitle>
              <p className="text-caption leading-normal text-grayscale-text-caption">
                {formatWhen(session.start, session.end)}
              </p>
            </CardHeader>
          </Card>

          <div className="contents lg:grid lg:grid-cols-2 lg:gap-ns-2xl">
            <Card size="compact">
              <CardHeader>
                <CardTitle>Siswa & lokasi</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="flex flex-col gap-ns-m">
                  <SummaryRow label="Siswa" labelClassName="w-[104px]">
                    {session.student.name}
                  </SummaryRow>
                  {session.student.grade && (
                    <SummaryRow label="Kelas" labelClassName="w-[104px]">
                      {session.student.grade}
                    </SummaryRow>
                  )}
                  {session.address && (
                    <SummaryRow label="Alamat" labelClassName="w-[104px]">
                      {session.address}
                    </SummaryRow>
                  )}
                  <SummaryRow label="Wali" labelClassName="w-[104px]">
                    {session.parent.name}
                  </SummaryRow>
                  <SummaryRow label="Telepon" labelClassName="w-[104px]">
                    <span className="flex items-center justify-between gap-ns-m">
                      <span className="whitespace-nowrap">
                        {session.parent.phone}
                      </span>
                      {whatsAppUrl && (
                        <Button
                          variant="secondary"
                          size="sm"
                          className="-my-ns-s"
                          nativeButton={false}
                          render={
                            <a
                              href={whatsAppUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            />
                          }
                        >
                          Hubungi
                        </Button>
                      )}
                    </span>
                  </SummaryRow>
                </dl>
              </CardContent>
            </Card>

            <PreviousMeeting previous={session.previous} />
          </div>
        </>
      ) : null}
    </DetailScreen>
  )
}

function PreviousMeeting({
  previous,
}: {
  previous: TutorScheduleDetail["previous"]
}) {
  return (
    <Card size="compact">
      <CardHeader>
        <CardTitle>Pertemuan sebelumnya</CardTitle>
      </CardHeader>
      <CardContent>
        {previous ? (
          <dl className="flex flex-col gap-ns-m">
            <SummaryRow label="Tanggal" labelClassName="w-[104px]">
              {formatWeekdayDate(previous.date)}
            </SummaryRow>
            <SummaryRow label="Materi" labelClassName="w-[104px]">
              {previous.topic
                ? `${previous.topic} (${previous.subject})`
                : previous.subject}
            </SummaryRow>
            {previous.notes && (
              <SummaryRow label="Catatan" labelClassName="w-[104px]">
                {previous.notes}
              </SummaryRow>
            )}
          </dl>
        ) : (
          <p className="text-subtitle leading-normal text-grayscale-text-body">
            Ini pertemuan pertama Anda dengan siswa ini.
          </p>
        )}
      </CardContent>
    </Card>
  )
}

export { DetailJadwalTutor }
