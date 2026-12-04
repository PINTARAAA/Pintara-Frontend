import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Link, useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  StatusBadge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DataState,
  Badge,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Link as TextLink,
  Textarea,
  Timeline,
  TimelineItem,
  toast,
} from "@/components"
import { SummaryRow } from "@/features/pendaftaran/components"
import {
  isNotFoundError,
  presensiConflictMessage,
  submitClarification,
  tutorSessionQuery,
} from "@/features/presensi/api"
import type { CorrectionSummary, TutorSession } from "@/types/presensi"
import {
  describeChanges,
  formatLongDate,
  sessionTitle,
} from "@/features/presensi/lib"
import { formatTimeRange } from "@/lib/format"
import { getErrorMessage, resolveFileUrl } from "@/lib/api"
import { LBB_CONTACT } from "@/lib/constants"

/*
 * T3 · Detail Presensi · Figma "Status Presensi / Detail - Keberatan" dan
 * "Detail - Menunggu wali".
 *
 * Kartu judul (sesi, tanggal · jadwal, badge) · [Keberatan dari wali] ·
 * Progres presensi (Timeline) · Data yang Anda isi · catatan. Bila ada
 * keberatan: bilah aksi "Hubungi Pengelola LBB" (WhatsApp).
 *
 * Desktop (≥ lg, frame "… (Desktop)"): halaman putih, Page header (kembali
 * "Status Presensi", judul) dengan "Hubungi Pengelola LBB" di kanan. Kartu
 * judul · keberatan · data · catatan di kolom utama (gap 24), Progres
 * presensi 420px di kanan (jarak 40).
 *
 * Temuan #46: "Ajukan Koreksi" selama presensi belum final dan tidak ada
 * pengajuan yang menunggu; kartu "Pengajuan koreksi" menampilkan status
 * pengajuan terakhir. Temuan #47: saat keberatan belum diputuskan, tutor
 * bisa mengirim satu klarifikasi untuk Pengelola LBB.
 */
const LBB_WHATSAPP = LBB_CONTACT.whatsapp

/* "19 Nov, 20.15" */
const stamp = (date: Date) => format(date, "d MMM, HH.mm", { locale: localeId })

function DetailPresensi() {
  const { sessionId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(tutorSessionQuery(sessionId))
  const session = query.data
  const record = session?.record
  const canCorrect =
    !!record && !record.finalAt && record.correction?.status !== "menunggu"

  return (
    <DetailScreen
      title="Detail Presensi"
      desktopHeader="page"
      backLabel="Status Presensi"
      backTo="/tutor/presensi/status"
      desktopWidth="wide"
      desktopActions="header"
      className="lg:pt-ns-3xl"
      footer={
        (record?.validation === "keberatan" || canCorrect) && (
          <>
            {canCorrect && (
              <Button
                variant={record?.validation === "keberatan" ? "secondary" : "primary"}
                nativeButton={false}
                render={<Link to={`/tutor/presensi/status/${sessionId}/koreksi`} />}
              >
                Ajukan Koreksi
              </Button>
            )}
            {record?.validation === "keberatan" && (
          <Button
            variant="secondary"
            nativeButton={false}
            render={
              <a
                href={`https://wa.me/${LBB_WHATSAPP}`}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            Hubungi Pengelola LBB
          </Button>
            )}
          </>
        )
      }
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat presensi…" />
      ) : query.isError ? (
        isNotFoundError(query.error) ? (
          <DataState
            state="empty"
            title="Presensi tidak ditemukan"
            description="Sesi ini mungkin sudah dihapus dari jadwal."
            action={{
              label: "Kembali ke Status Presensi",
              onClick: () =>
                navigate("/tutor/presensi/status", { replace: true }),
            }}
          />
        ) : (
          <DataState
            state="error"
            title="Presensi gagal dimuat"
            description={getErrorMessage(query.error)}
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        )
      ) : session && !record ? (
        <DataState
          state="empty"
          title="Presensi belum dikumpulkan"
          description="Isi presensi sesi ini terlebih dahulu."
          action={{
            label: "Isi Presensi",
            onClick: () =>
              navigate(`/tutor/presensi/${session.id}`, { replace: true }),
          }}
        />
      ) : session && record ? (
        <div className="contents lg:grid wide:grid-cols-[minmax(0,1fr)_420px] lg:items-start lg:gap-x-ns-4xl">
          <div className="contents lg:flex lg:flex-col lg:gap-ns-2xl">
            <Card size="compact">
              <CardHeader>
                <CardTitle>{sessionTitle(session)}</CardTitle>
                <p className="text-caption leading-normal text-grayscale-text-caption">
                  {formatLongDate(session.start)} ·{" "}
                  {formatTimeRange(session.start, session.end)}
                </p>
              </CardHeader>
              <CardContent>
                <StatusBadge category="presensi" status={record.validation} />
              </CardContent>
            </Card>

            {record.objection && (
              <Card size="compact">
                <CardHeader>
                  <CardTitle>Keberatan dari wali</CardTitle>
                  <CardDescription>
                    {session.student.parentSalutation}{" "}
                    {session.student.parentName} · {stamp(record.objection.at)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <blockquote>“{record.objection.reason}”</blockquote>
                </CardContent>
              </Card>
            )}

            {record.validation === "keberatan" &&
              (record.clarification ? (
                <Card size="compact">
                  <CardHeader>
                    <CardTitle>Klarifikasi Anda</CardTitle>
                    <CardDescription>
                      Dikirim {stamp(record.clarification.submittedAt)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <blockquote className="whitespace-pre-wrap">
                      “{record.clarification.message}”
                    </blockquote>
                  </CardContent>
                </Card>
              ) : (
                !record.review && <ClarificationForm sessionId={session.id} />
              ))}

            {record.correction && (
              <CorrectionCard correction={record.correction} />
            )}

            {/* Mobile: setelah keberatan; desktop: kolom kanan */}
            <ProgressCard session={session} className="lg:hidden" />
            <FilledDataCard session={session} />

            {record.validation === "keberatan" && !record.clarification && (
              <p className="text-caption leading-normal text-grayscale-text-caption">
                Pengelola LBB akan meninjau keberatan ini. Kirim klarifikasi
                bila data Anda sudah benar, atau ajukan koreksi bila ada yang
                keliru.
              </p>
            )}
          </div>
          <ProgressCard session={session} className="hidden lg:flex" />
        </div>
      ) : null}
    </DetailScreen>
  )
}

function ProgressCard({
  session,
  className,
}: {
  session: TutorSession
  className?: string
}) {
  const record = session.record!
  const parent = `${session.student.parentSalutation} ${session.student.parentName}`

  return (
    <Card size="compact" className={className}>
      <CardHeader>
        <CardTitle>Progres presensi</CardTitle>
      </CardHeader>
      <CardContent>
        <Timeline aria-label="Progres presensi">
          <TimelineItem
            state="done"
            title="Presensi dikumpulkan"
            description="Anda mengisi presensi sesi ini."
            timestamp={stamp(record.submittedAt)}
          />
          {record.validation === "keberatan" ? (
            <>
              <TimelineItem
                state="rejected"
                title="Dikeberatan wali"
                description="Wali murid tidak menyetujui data kehadiran."
                timestamp={record.objection && stamp(record.objection.at)}
              />
              <TimelineItem
                state="current"
                title="Ditinjau Pengelola LBB"
                description="Pengelola akan mengoreksi atau menetapkan presensi."
              />
            </>
          ) : record.validation === "belum_divalidasi" ? (
            <>
              <TimelineItem
                state="current"
                title="Menunggu validasi wali"
                description={`${parent} belum memeriksa sesi ini.`}
              />
              <TimelineItem
                state="upcoming"
                title="Verifikasi Pengelola LBB"
                description="Pemeriksaan akhir sebelum rekap."
              />
            </>
          ) : (
            <>
              <TimelineItem
                state="done"
                title="Divalidasi wali"
                description={`${parent} menyetujui data kehadiran.`}
                timestamp={record.validatedAt && stamp(record.validatedAt)}
              />
              <TimelineItem
                state="done"
                title="Verifikasi Pengelola LBB"
                description="Presensi sudah diverifikasi final."
              />
            </>
          )}
          <TimelineItem
            state={
              record.validation === "sudah_divalidasi" ? "done" : "upcoming"
            }
            title="Masuk rekap honor"
            description={
              !record.held
                ? "Sesi tidak terlaksana tidak dihitung dalam honor."
                : record.validation === "sudah_divalidasi"
                  ? "Sesi ini dihitung dalam rekap honor bulan ini."
                  : "Dihitung setelah presensi diverifikasi final."
            }
          />
        </Timeline>
      </CardContent>
    </Card>
  )
}

function FilledDataCard({ session }: { session: TutorSession }) {
  const record = session.record!
  return (
    <Card size="compact">
      <CardHeader>
        <CardTitle>Data yang Anda isi</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col gap-ns-m">
          {record.held ? (
            <>
              <SummaryRow label="Waktu tercatat">
                {record.actualStart}–{record.actualEnd}
              </SummaryRow>
              <SummaryRow label="Kehadiran siswa">
                {record.studentPresent ? "Hadir" : "Tidak hadir"}
              </SummaryRow>
              <SummaryRow label="Materi">{record.topic}</SummaryRow>
              {record.notes && (
                <SummaryRow label="Catatan">{record.notes}</SummaryRow>
              )}
              {record.attachment && (
                <SummaryRow label="Dokumentasi">
                  {record.attachment.url ? (
                    <TextLink
                      size="sm"
                      className="break-all"
                      render={
                        <a
                          href={resolveFileUrl(record.attachment.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                        />
                      }
                    >
                      {record.attachment.name}
                    </TextLink>
                  ) : (
                    record.attachment.name
                  )}
                </SummaryRow>
              )}
            </>
          ) : (
            <>
              <SummaryRow label="Status sesi">Tidak terlaksana</SummaryRow>
              <SummaryRow label="Alasan">{record.cancelReason}</SummaryRow>
            </>
          )}
        </dl>
      </CardContent>
    </Card>
  )
}

const CORRECTION_BADGE = {
  menunggu: { tone: "warning", label: "Menunggu keputusan" },
  disetujui: { tone: "success", label: "Disetujui" },
  ditolak: { tone: "error", label: "Ditolak" },
} as const

/* Pengajuan koreksi terakhir (temuan #46) */
function CorrectionCard({ correction }: { correction: CorrectionSummary }) {
  const badge = CORRECTION_BADGE[correction.status]
  return (
    <Card size="compact">
      <CardHeader>
        <CardTitle>Pengajuan koreksi</CardTitle>
        <CardDescription>
          Diajukan {stamp(correction.submittedAt)}
          {correction.decidedAt && ` · diputuskan ${stamp(correction.decidedAt)}`}
        </CardDescription>
      </CardHeader>
      <CardContent className="gap-ns-m flex flex-col items-start">
        <Badge tone={badge.tone}>{badge.label}</Badge>
        <dl className="gap-ns-m flex w-full flex-col">
          {describeChanges(correction.changes).map(([label, value]) => (
            <SummaryRow key={label} label={label}>
              {value}
            </SummaryRow>
          ))}
          <SummaryRow label="Alasan">{correction.reason}</SummaryRow>
          {correction.note && (
            <SummaryRow label="Catatan pengelola">{correction.note}</SummaryRow>
          )}
        </dl>
        {correction.status === "disetujui" && (
          <p className="text-caption text-grayscale-text-caption leading-normal">
            Data presensi sudah diperbarui dan menunggu validasi ulang wali.
          </p>
        )}
      </CardContent>
    </Card>
  )
}

const CLARIFICATION_MAX = 500

/* Klarifikasi atas keberatan wali, sekali per keberatan (temuan #47) */
function ClarificationForm({ sessionId }: { sessionId: string }) {
  const queryClient = useQueryClient()
  const [message, setMessage] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)

  const send = useMutation({
    mutationFn: () => submitClarification(sessionId, message),
    networkMode: "always",
    onSuccess: (updated) => {
      queryClient.setQueryData(tutorSessionQuery(sessionId).queryKey, updated)
      void queryClient.invalidateQueries({ queryKey: ["presensi", "status"] })
      toast.success("Klarifikasi terkirim", {
        description: "Pengelola LBB akan mempertimbangkannya saat meninjau keberatan.",
      })
    },
    onError: (err) => {
      const conflict = presensiConflictMessage(err)
      if (conflict) {
        void queryClient.invalidateQueries({ queryKey: ["presensi", "sesi", sessionId] })
        toast.warning("Klarifikasi tidak bisa dikirim", { description: conflict })
        return
      }
      toast.error("Klarifikasi gagal dikirim", {
        description: `${getErrorMessage(err).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })

  return (
    <Card size="compact">
      <CardHeader>
        <CardTitle>Beri klarifikasi</CardTitle>
        <CardDescription>
          Jelaskan versi Anda kepada Pengelola LBB. Klarifikasi hanya bisa
          dikirim sekali.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          noValidate
          aria-label="Formulir klarifikasi"
          className="gap-ns-m flex flex-col"
          onSubmit={(e) => {
            e.preventDefault()
            if (!message.trim()) {
              setError("Tuliskan klarifikasi Anda.")
              return
            }
            send.mutate()
          }}
        >
          <Field>
            <FieldLabel htmlFor="clarification" required>
              Klarifikasi
            </FieldLabel>
            <Textarea
              id="clarification"
              value={message}
              maxLength={CLARIFICATION_MAX}
              placeholder="Contoh: Sesi berjalan sesuai jadwal; siswa hadir sejak 16.00."
              aria-invalid={error ? true : undefined}
              onChange={(e) => {
                setMessage(e.target.value)
                setError(null)
              }}
            />
            {error ? (
              <FieldError counter={`${message.length}/${CLARIFICATION_MAX}`}>
                {error}
              </FieldError>
            ) : (
              <FieldDescription counter={`${message.length}/${CLARIFICATION_MAX}`}>
                Wali tidak melihat klarifikasi ini.
              </FieldDescription>
            )}
          </Field>
          <Button type="submit" className="self-end" disabled={send.isPending}>
            {send.isPending ? "Mengirim…" : "Kirim Klarifikasi"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

export { DetailPresensi }
