import * as React from "react"
import { useQuery } from "@tanstack/react-query"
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
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataState,
} from "@/components"
import {
  honorDetailQuery,
  METHOD_LABEL,
  isHonorNotFoundError,
  tutorHonorQuery,
} from "@/features/keuangan/api"
import { useHonorReport } from "@/features/keuangan/hooks"
import { SummaryRow } from "@/features/pendaftaran/components"
import type { HonorDetail } from "@/types/keuangan"
import {
  firstName,
  formatWeekdayDate,
  formatRupiah,
  formatDate,
} from "@/lib/format"

const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })

type Perspective = "pengelola" | "tutor"

function RincianHonor({
  perspective = "pengelola",
}: {
  perspective?: Perspective
}) {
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
            className="flex flex-col gap-ns-s rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-l leading-normal"
          >
            <div className="flex items-start justify-between gap-ns-m">
              <h2 className="text-subtitle font-bold text-grayscale-text-title">
                {isTutor
                  ? monthLabel(honor.month)
                  : `${honor.name}, ${monthLabel(honor.month)}`}
              </h2>
              <StatusBadge category="pembayaran" status={honor.status} />
            </div>
            <p className="text-h3 font-bold text-grayscale-text-title">
              {formatRupiah(honor.total)}
            </p>
          </section>

          <div className="contents lg:grid lg:items-start lg:gap-ns-2xl wide:grid-cols-[minmax(0,1fr)_420px]">
            <Card size="compact">
              <CardHeader className="gap-ns-2xs">
                <CardTitle>Perhitungan</CardTitle>
                <p className="text-caption leading-normal text-primary-text-primary">
                  Dari {honor.sessions} presensi terverifikasi final
                </p>
              </CardHeader>
              <CardContent className="flex flex-col gap-ns-m">
                <div className="flex flex-col gap-ns-m sm:hidden">
                  <dl className="flex flex-col gap-ns-m">
                    {honor.lines.map((line, i) => (
                      <SummaryRow
                        key={`${line.subject}-${line.rate}-${i}`}
                        align="between"
                        label={`${line.subject}, ${line.sessions} sesi dengan tarif ${formatRupiah(line.rate)}`}
                      >
                        {formatRupiah(line.amount)}
                      </SummaryRow>
                    ))}
                  </dl>
                  <div
                    aria-hidden="true"
                    className="h-px bg-grayscale-border-disabled"
                  />
                  <div className="flex items-center justify-between gap-ns-m leading-normal">
                    <span className="text-subtitle font-bold text-grayscale-text-title">
                      Total honor
                    </span>
                    <span className="text-body font-bold text-grayscale-text-title">
                      {formatRupiah(honor.total)}
                    </span>
                  </div>
                </div>
                <div className="hidden sm:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Mata pelajaran</TableHead>
                        <TableHead className="text-right">Sesi</TableHead>
                        <TableHead className="text-right">Tarif</TableHead>
                        <TableHead className="text-right">Jumlah</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {honor.lines.map((line, i) => (
                        <TableRow key={`${line.subject}-${line.rate}-${i}`}>
                          <TableCell>{line.subject}</TableCell>
                          <TableCell className="text-right">
                            {line.sessions}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatRupiah(line.rate)}
                          </TableCell>
                          <TableCell className="text-right font-bold text-grayscale-text-title">
                            {formatRupiah(line.amount)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                    <TableFooter>
                      <TableRow>
                        <TableCell colSpan={3}>Total honor</TableCell>
                        <TableCell className="text-right text-grayscale-text-title">
                          {formatRupiah(honor.total)}
                        </TableCell>
                      </TableRow>
                    </TableFooter>
                  </Table>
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
                      <ul className="flex flex-col gap-ns-s text-caption leading-normal text-grayscale-text-body">
                        {honor.sessionList
                          .slice()
                          .sort((a, b) => a.start.getTime() - b.start.getTime())
                          .map((s) => (
                            <li
                              key={s.id}
                              className="flex justify-between gap-ns-m"
                            >
                              <span>
                                {formatWeekdayDate(s.start)}, {s.subject},{" "}
                                {firstName(s.student.name)}
                              </span>
                              <span className="shrink-0 text-grayscale-text-caption">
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

            <div className="contents lg:flex lg:flex-col lg:gap-ns-2xl">
              {honor.payments && honor.payments.length > 0 ? (
                <PaymentHistory honor={honor} />
              ) : honor.payment ? (
                <Card size="compact">
                  <CardHeader>
                    <CardTitle>Pembayaran</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <dl className="flex flex-col gap-ns-m">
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
                    <dl className="flex flex-col gap-ns-m">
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
              <HonorConfirmationCard
                honor={honor}
                monthParam={month}
                perspective={perspective}
              />
            </div>
          </div>
        </>
      ) : null}
    </DetailScreen>
  )
}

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
      <CardContent className="flex flex-col gap-ns-m">
        <dl className="flex flex-col gap-ns-m">
          <SummaryRow label="Sudah dibayar" align="between">
            {formatRupiah(paid)}
          </SummaryRow>
          {remaining > 0 && (
            <SummaryRow label="Sisa" align="between">
              {formatRupiah(remaining)}
            </SummaryRow>
          )}
        </dl>
        <div aria-hidden="true" className="h-px bg-grayscale-border-disabled" />
        <ol
          aria-label="Riwayat pembayaran"
          className="flex flex-col gap-ns-l leading-normal"
        >
          {payments.map((p, i) => (
            <li key={p.id} className="flex flex-col gap-ns-2xs">
              <div className="flex items-start justify-between gap-ns-m">
                <span className="text-caption text-grayscale-text-body">
                  {payments.length > 1 && `Cicilan ${i + 1}, `}
                  {formatDate(p.paidAt)}, {METHOD_LABEL[p.method]}
                </span>
                <span className="shrink-0 text-caption font-bold text-grayscale-text-title">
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
                  <span className="text-caption break-all text-grayscale-text-caption">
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
  const confirmation = honor.confirmation ?? null
  const paid = (honor.paidAmount ?? honor.payment?.amount ?? 0) > 0

  const {
    reporting,
    note,
    error,
    confirm,
    startReporting,
    cancelReporting,
    changeNote,
    submitReport,
  } = useHonorReport(monthParam)

  if (!isTutor && !confirmation) {
    return (
      <p className="text-caption leading-normal text-grayscale-text-caption">
        Tutor belum mengonfirmasi penerimaan honor ini.
      </p>
    )
  }

  return (
    <Card size="compact">
      <CardHeader>
        <CardTitle>
          {isTutor ? "Konfirmasi penerimaan" : "Konfirmasi tutor"}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-ns-m">
        {confirmation ? (
          <>
            <Badge tone={confirmation.received ? "success" : "warning"}>
              {confirmation.received ? "Sudah diterima" : "Ada selisih"}
            </Badge>
            <dl className="flex w-full flex-col gap-ns-m">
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
          <p className="text-subtitle leading-normal text-grayscale-text-body">
            Konfirmasi bisa dilakukan setelah Pengelola LBB mencatat pembayaran
            honor ini.
          </p>
        ) : (
          <p className="text-subtitle leading-normal text-grayscale-text-body">
            Sudah menerima honor bulan ini? Konfirmasi agar Pengelola LBB tahu
            pembayarannya sampai.
          </p>
        )}

        {isTutor && paid && !reporting && (
          <div className="flex flex-wrap gap-ns-m">
            <ConfirmDialog
              title="Konfirmasi honor diterima?"
              description={`Anda menyatakan sudah menerima ${formatRupiah(honor.paidAmount ?? 0)} untuk ${monthLabel(honor.month)}.`}
              confirmLabel="Ya, sudah diterima"
              onConfirm={() => confirm.mutateAsync(true).then(() => undefined)}
              trigger={
                <Button size="sm" disabled={confirm.isPending}>
                  {confirmation?.received
                    ? "Konfirmasi ulang"
                    : "Sudah Diterima"}
                </Button>
              }
            />
            <Button
              size="sm"
              variant="secondary"
              disabled={confirm.isPending}
              onClick={startReporting}
            >
              Ada Selisih
            </Button>
          </div>
        )}

        {isTutor && reporting && (
          <form
            noValidate
            aria-label="Formulir laporan selisih honor"
            className="flex w-full flex-col gap-ns-m"
            onSubmit={(e) => {
              e.preventDefault()
              submitReport()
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
                onChange={(e) => changeNote(e.target.value)}
              />
              {error ? (
                <FieldError counter={`${note.length}/${NOTE_MAX}`}>
                  {error}
                </FieldError>
              ) : (
                <FieldDescription counter={`${note.length}/${NOTE_MAX}`}>
                  Dikirim ke Pengelola LBB.
                </FieldDescription>
              )}
            </Field>
            <div className="flex justify-end gap-ns-m">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={cancelReporting}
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

const RincianHonorTutor = () => <RincianHonor perspective="tutor" />

export { RincianHonor, RincianHonorTutor }
