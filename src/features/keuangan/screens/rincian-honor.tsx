import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Link, useNavigate, useParams } from "react-router"

import {
  Link as TextLink,
  DetailScreen,
  Badge,
  ConfirmDialog,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Textarea,
  toast,
  StatusBadge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataState,
} from "@/components"
import {
  confirmTutorHonor,
  honorDetailQuery,
  isNotPaidError,
  METHOD_LABEL,
  isHonorNotFoundError,
  tutorHonorQuery,
} from "@/features/keuangan/api"
import { getErrorMessage, isApiError } from "@/lib/api"
import { SummaryRow } from "@/features/pendaftaran/components"
import type { HonorDetail } from "@/types/keuangan"
import {
  firstName,
  formatWeekdayDate,
  formatRupiah,
  formatDate,
} from "@/lib/format"

/*
 * P7 · Rincian Honor · Figma "Honor / Rincian tutor"
 *
 * Kartu judul (tutor · bulan, badge status pembayaran, total) → Perhitungan
 * (per mapel: sesi × tarif, total; "Lihat N sesi" bila rincian sesi
 * tersedia) → Pengambilan honor (metode biasa, catatan) → [Pembayaran].
 * Bilah aksi: Catat Pembayaran (selama belum lunas).
 *
 * Desktop (Figma "Honor / Rincian tutor (Desktop)"): Page header "←
 * Keuangan" dengan Catat Pembayaran di kanan; kartu judul selebar konten,
 * lalu Perhitungan di kiri dan Pengambilan/Pembayaran 420px di kanan.
 *
 * Temuan #50: dipakai juga oleh tutor (`/tutor/honor/:month`,
 * perspective="tutor") tanpa Catat Pembayaran. Kartu "Konfirmasi tutor":
 * tutor menandai honor diterima atau melaporkan selisih (setelah ada
 * pembayaran); pengelola melihat status konfirmasinya.
 */
const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })

type Perspective = "pengelola" | "tutor"

function RincianHonor({ perspective = "pengelola" }: { perspective?: Perspective }) {
  const { month = "", tutorId = "" } = useParams()
  const navigate = useNavigate()
  const isTutor = perspective === "tutor"
  const query = useQuery(
    isTutor ? tutorHonorQuery(month) : honorDetailQuery(month, tutorId)
  )
  const honor = query.data
  const [showSessions, setShowSessions] = React.useState(false)
  const backTo = isTutor ? "/tutor/honor" : "/pengelola/keuangan"

  return (
    <DetailScreen
      title="Rincian Honor"
      backLabel={isTutor ? "Honor" : "Keuangan"}
      backTo={backTo}
      desktopHeader="page"
      desktopActions="header"
      desktopWidth="wide"
      footer={
        honor &&
        !isTutor &&
        honor.status !== "lunas" && (
          <Button
            nativeButton={false}
            render={
              <Link
                to={`/pengelola/keuangan/honor/${month}/${tutorId}/bayar`}
              />
            }
          >
            Catat Pembayaran
          </Button>
        )
      }
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat rincian honor…" />
      ) : query.isError ? (
        isHonorNotFoundError(query.error) ? (
          <DataState
            state="empty"
            title="Rincian honor tidak ditemukan"
            description="Rekap honor bulan ini mungkin belum dihitung."
            action={{
              label: isTutor ? "Kembali ke Honor" : "Kembali ke Keuangan",
              onClick: () => navigate(backTo, { replace: true }),
            }}
          />
        ) : (
          <DataState
            state="error"
            title="Rincian honor gagal dimuat"
            description="Periksa koneksi Anda, lalu coba lagi."
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        )
      ) : honor ? (
        <>
          <section
            aria-label="Ringkasan honor"
            className="gap-ns-s border-grayscale-border-default bg-grayscale-surface-default p-ns-l flex flex-col rounded-(--comp-radius-md) border leading-normal"
          >
            <div className="gap-ns-m flex items-start justify-between">
              <h2 className="text-subtitle text-grayscale-text-title font-bold">
                {isTutor ? monthLabel(honor.month) : `${honor.name} · ${monthLabel(honor.month)}`}
              </h2>
              <StatusBadge category="pembayaran" status={honor.status} />
            </div>
            <p className="text-h3 text-grayscale-text-title font-bold">
              {formatRupiah(honor.total)}
            </p>
          </section>

          {/* Desktop: Perhitungan di kiri, Pengambilan/Pembayaran 420px kanan */}
          <div className="contents lg:grid wide:grid-cols-[minmax(0,1fr)_420px] lg:items-start lg:gap-ns-2xl">
            <Card size="compact">
              <CardHeader className="gap-ns-2xs">
                <CardTitle>Perhitungan</CardTitle>
                <p className="text-caption text-primary-text-primary leading-normal">
                  Dari {honor.sessions} presensi terverifikasi final
                </p>
              </CardHeader>
              <CardContent className="gap-ns-m flex flex-col">
                <dl className="gap-ns-m flex flex-col">
                  {honor.lines.map((line) => (
                    <SummaryRow
                      key={line.subject}
                      align="between"
                      label={`${line.subject} · ${line.sessions} sesi × ${formatRupiah(line.rate)}`}
                    >
                      {formatRupiah(line.amount)}
                    </SummaryRow>
                  ))}
                </dl>
                <div
                  aria-hidden="true"
                  className="bg-grayscale-border-disabled h-px"
                />
                <div className="gap-ns-m flex items-center justify-between leading-normal">
                  <span className="text-subtitle text-grayscale-text-title font-bold">
                    Total honor
                  </span>
                  <span className="text-body text-grayscale-text-title font-bold">
                    {formatRupiah(honor.total)}
                  </span>
                </div>

                {honor.sessionList && honor.sessionList.length > 0 && (
                  <>
                    <TextLink
                      size="sm"
                      chevron={!showSessions}
                      className="-ml-ns-2xs"
                      render={<button type="button" />}
                      aria-expanded={showSessions}
                      onClick={() => setShowSessions((v) => !v)}
                    >
                      {showSessions
                        ? "Sembunyikan sesi"
                        : `Lihat ${honor.sessionList.length} sesi`}
                    </TextLink>
                    {showSessions && (
                      <ul className="gap-ns-s text-caption text-grayscale-text-body flex flex-col leading-normal">
                        {honor.sessionList
                          .slice()
                          .sort((a, b) => a.start.getTime() - b.start.getTime())
                          .map((s) => (
                            <li
                              key={s.id}
                              className="gap-ns-m flex justify-between"
                            >
                              <span>
                                {formatWeekdayDate(s.start)} · {s.subject} ·{" "}
                                {firstName(s.student.name)}
                              </span>
                              <span className="text-grayscale-text-caption shrink-0">
                                {s.record?.actualStart}–{s.record?.actualEnd}
                              </span>
                            </li>
                          ))}
                      </ul>
                    )}
                  </>
                )}
              </CardContent>
            </Card>

            {honor.payments && honor.payments.length > 0 ? (
              <PaymentHistory honor={honor} />
            ) : honor.payment ? (
              <Card size="compact">
                <CardHeader>
                  <CardTitle>Pembayaran</CardTitle>
                </CardHeader>
                <CardContent>
                  <dl className="gap-ns-m flex flex-col">
                    <SummaryRow label="Nominal" align="between">
                      {formatRupiah(honor.payment.amount)}
                    </SummaryRow>
                    <SummaryRow label="Metode" align="between">
                      {METHOD_LABEL[honor.payment.method]}
                    </SummaryRow>
                    <SummaryRow label="Tanggal" align="between">
                      {formatDate(honor.payment.paidAt)}
                    </SummaryRow>
                    <SummaryRow label="Bukti" align="between">
                      <span className="break-all">
                        {honor.payment.proof.name}
                      </span>
                    </SummaryRow>
                  </dl>
                </CardContent>
              </Card>
            ) : (
              <Card size="compact">
                <CardHeader>
                  <CardTitle>Pengambilan honor</CardTitle>
                </CardHeader>
                <CardContent>
                  <dl className="gap-ns-m flex flex-col">
                    <SummaryRow label="Metode biasa" align="between">
                      {METHOD_LABEL[honor.method]}
                    </SummaryRow>
                    {honor.methodNote && (
                      <SummaryRow label="Catatan" align="between">
                        {honor.methodNote}
                      </SummaryRow>
                    )}
                  </dl>
                </CardContent>
              </Card>
            )}
          </div>

          <HonorConfirmationCard
            honor={honor}
            monthParam={month}
            perspective={perspective}
          />
        </>
      ) : null}
    </DetailScreen>
  )
}

/*
 * Pembayaran · total dibayar (+ sisa bila belum lunas), lalu tiap cicilan:
 * tanggal · metode, nominal, dan bukti (tautan bila berkas tersimpan).
 */
function PaymentHistory({ honor }: { honor: HonorDetail }) {
  const payments = honor.payments ?? []
  const paid =
    honor.paidAmount ?? payments.reduce((sum, p) => sum + p.amount, 0)
  const remaining = Math.max(0, honor.total - paid)
  return (
    <Card size="compact">
      <CardHeader>
        <CardTitle>Pembayaran</CardTitle>
      </CardHeader>
      <CardContent className="gap-ns-m flex flex-col">
        <dl className="gap-ns-m flex flex-col">
          <SummaryRow label="Sudah dibayar" align="between">
            {formatRupiah(paid)}
          </SummaryRow>
          {remaining > 0 && (
            <SummaryRow label="Sisa" align="between">
              {formatRupiah(remaining)}
            </SummaryRow>
          )}
        </dl>
        <div aria-hidden="true" className="bg-grayscale-border-disabled h-px" />
        <ol
          aria-label="Riwayat pembayaran"
          className="gap-ns-l flex flex-col leading-normal"
        >
          {payments.map((p, i) => (
            <li key={p.id} className="gap-ns-2xs flex flex-col">
              <div className="gap-ns-m flex items-start justify-between">
                <span className="text-caption text-grayscale-text-body">
                  {payments.length > 1 && `Cicilan ${i + 1} · `}
                  {formatDate(p.paidAt)} · {METHOD_LABEL[p.method]}
                </span>
                <span className="text-caption text-grayscale-text-title shrink-0 font-bold">
                  {formatRupiah(p.amount)}
                </span>
              </div>
              {p.proof.url ? (
                <TextLink
                  size="sm"
                  className="-ml-ns-2xs self-start break-all"
                  render={
                    <a
                      href={p.proof.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                >
                  {p.proof.name || "Lihat bukti"}
                </TextLink>
              ) : (
                p.proof.name && (
                  <span className="text-caption text-grayscale-text-caption break-all">
                    Bukti: {p.proof.name}
                  </span>
                )
              )}
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  )
}

const NOTE_MAX = 500
const stamp = (d: Date) => format(d, "d MMM yyyy, HH.mm", { locale: localeId })

/*
 * Konfirmasi tutor (temuan #50). Tutor: belum dibayar → info; sudah ada
 * pembayaran → "Sudah diterima" (konfirmasi) atau "Ada selisih" (catatan
 * wajib). Konfirmasi bisa diperbarui; yang terakhir berlaku. Pengelola:
 * status saja.
 */
function HonorConfirmationCard({
  honor,
  monthParam,
  perspective,
}: {
  honor: HonorDetail
  monthParam: string
  perspective: Perspective
}) {
  const isTutor = perspective === "tutor"
  const queryClient = useQueryClient()
  const [reporting, setReporting] = React.useState(false)
  const [note, setNote] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const confirmation = honor.confirmation ?? null
  const paid = (honor.paidAmount ?? honor.payment?.amount ?? 0) > 0

  const confirm = useMutation({
    mutationFn: (received: boolean) =>
      confirmTutorHonor(monthParam, { received, note: received ? undefined : note }),
    networkMode: "always",
    onSuccess: (updated, received) => {
      queryClient.setQueryData(tutorHonorQuery(monthParam).queryKey, updated)
      void queryClient.invalidateQueries({ queryKey: ["honor", "tutor", "daftar"] })
      setReporting(false)
      setNote("")
      toast.success(received ? "Honor dikonfirmasi diterima" : "Laporan selisih terkirim", {
        description: received ? undefined : "Pengelola LBB akan menindaklanjuti laporan Anda.",
      })
    },
    onError: (err) => {
      if (isNotPaidError(err)) {
        toast.warning("Honor belum dibayarkan", {
          description: "Konfirmasi bisa dilakukan setelah Pengelola LBB mencatat pembayaran.",
        })
        return
      }
      if (isApiError(err) && err.fieldErrors.note) {
        setError(err.fieldErrors.note)
        return
      }
      toast.error("Konfirmasi gagal dikirim", { description: getErrorMessage(err) })
    },
  })

  if (!isTutor && !confirmation) {
    return (
      <p className="text-caption text-grayscale-text-caption leading-normal">
        Tutor belum mengonfirmasi penerimaan honor ini.
      </p>
    )
  }

  return (
    <Card size="compact">
      <CardHeader>
        <CardTitle>{isTutor ? "Konfirmasi penerimaan" : "Konfirmasi tutor"}</CardTitle>
      </CardHeader>
      <CardContent className="gap-ns-m flex flex-col items-start">
        {confirmation ? (
          <>
            <Badge tone={confirmation.received ? "success" : "warning"}>
              {confirmation.received ? "Sudah diterima" : "Ada selisih"}
            </Badge>
            <dl className="gap-ns-m flex w-full flex-col">
              <SummaryRow label="Dikonfirmasi" align="between">
                {stamp(confirmation.confirmedAt)}
              </SummaryRow>
              {confirmation.note && (
                <SummaryRow label="Catatan" align="between">
                  {confirmation.note}
                </SummaryRow>
              )}
            </dl>
          </>
        ) : isTutor && !paid ? (
          <p className="text-subtitle text-grayscale-text-body leading-normal">
            Konfirmasi bisa dilakukan setelah Pengelola LBB mencatat pembayaran
            honor ini.
          </p>
        ) : (
          <p className="text-subtitle text-grayscale-text-body leading-normal">
            Sudah menerima honor bulan ini? Konfirmasi agar Pengelola LBB tahu
            pembayarannya sampai.
          </p>
        )}

        {isTutor && paid && !reporting && (
          <div className="gap-ns-m flex flex-wrap">
            <ConfirmDialog
              title="Konfirmasi honor diterima?"
              description={`Anda menyatakan sudah menerima ${formatRupiah(honor.paidAmount ?? 0)} untuk ${monthLabel(honor.month)}.`}
              confirmLabel="Ya, sudah diterima"
              onConfirm={() => confirm.mutateAsync(true).then(() => undefined)}
              trigger={
                <Button size="sm" disabled={confirm.isPending}>
                  {confirmation?.received ? "Konfirmasi ulang" : "Sudah Diterima"}
                </Button>
              }
            />
            <Button
              size="sm"
              variant="secondary"
              disabled={confirm.isPending}
              onClick={() => setReporting(true)}
            >
              Ada Selisih
            </Button>
          </div>
        )}

        {isTutor && reporting && (
          <form
            noValidate
            aria-label="Formulir laporan selisih honor"
            className="gap-ns-m flex w-full flex-col"
            onSubmit={(e) => {
              e.preventDefault()
              if (!note.trim()) {
                setError("Jelaskan selisih atau alasan honor belum diterima.")
                return
              }
              confirm.mutate(false)
            }}
          >
            <Field>
              <FieldLabel htmlFor="honor-note" required>
                Catatan selisih
              </FieldLabel>
              <Textarea
                id="honor-note"
                value={note}
                maxLength={NOTE_MAX}
                placeholder="Contoh: Baru menerima Rp300.000 dari Rp480.000."
                aria-invalid={error ? true : undefined}
                onChange={(e) => {
                  setNote(e.target.value)
                  setError(null)
                }}
              />
              {error ? (
                <FieldError counter={`${note.length}/${NOTE_MAX}`}>{error}</FieldError>
              ) : (
                <FieldDescription counter={`${note.length}/${NOTE_MAX}`}>
                  Dikirim ke Pengelola LBB.
                </FieldDescription>
              )}
            </Field>
            <div className="gap-ns-m flex justify-end">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => {
                  setReporting(false)
                  setError(null)
                }}
              >
                Batal
              </Button>
              <Button type="submit" size="sm" disabled={confirm.isPending}>
                {confirm.isPending ? "Mengirim…" : "Kirim Laporan"}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  )
}

export { RincianHonor }
