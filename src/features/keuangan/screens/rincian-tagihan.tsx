import type * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Link, useNavigate, useParams } from "react-router"

import {
  AlertBanner,
  AttachmentPreview,
  Card,
  CardTitle,
  DetailScreen,
  StatusBadge,
  Button,
  DataState,
} from "@/components"
import {
  billRemaining,
  billStatus,
  billTotal,
  isReportNotFoundError,
  pendingGatewayPayment,
  studentBillQuery,
} from "@/features/keuangan/api"
import { CardSection, CardSectionDivider } from "@/features/tagihan/components"
import { channelLabel } from "@/features/tagihan/lib"
import type { BillPayment } from "@/types/keuangan"
import { resolveFileUrl } from "@/lib/api"
import { formatRupiah, formatDayMonth } from "@/lib/format"
import { cn } from "@/lib/styles"

const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })

const PAYMENT_STATUS: Record<BillPayment["status"], string> = {
  menunggu: "Menunggu pembayaran",
  berhasil: "Berhasil",
  kedaluwarsa: "Kedaluwarsa",
  gagal: "Gagal",
}

function paymentLabel(p: BillPayment) {
  const method = p.channel ? channelLabel(p.channel) : p.method
  const status = PAYMENT_STATUS[p.status] ?? p.status
  const isManual = p.source === "pengelola" || p.manual
  const parts = [formatDayMonth(p.createdAt), method]
  if (isManual) parts.push("Dicatat manual")
  if (!isManual || p.status !== "berhasil") parts.push(status)
  return parts.join(", ")
}

function Row({
  label,
  value,
  muted = false,
  attachment,
}: {
  label: React.ReactNode
  value: React.ReactNode
  muted?: boolean
  attachment?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-ns-s">
      <div className="flex items-start justify-between gap-ns-m leading-normal">
        <dt className="text-subtitle text-grayscale-text-body">{label}</dt>
        <dd
          className={cn(
            "shrink-0 text-subtitle font-bold",
            muted
              ? "text-grayscale-text-caption line-through"
              : "text-grayscale-text-title"
          )}
        >
          {value}
        </dd>
      </div>
      {attachment && <dd>{attachment}</dd>}
    </div>
  )
}

function proofOf(p: BillPayment) {
  const proof = p.proof ?? p.manual?.proof
  return proof?.url ? { name: proof.name, url: proof.url } : null
}

function TotalRow({ label, value }: { label: string; value: number }) {
  return (
    <>
      <div aria-hidden="true" className="h-px bg-grayscale-border-disabled" />
      <div className="flex items-center justify-between gap-ns-m leading-normal">
        <span className="text-subtitle font-bold text-grayscale-text-title">
          {label}
        </span>
        <span className="text-body font-bold text-grayscale-text-title">
          {formatRupiah(value)}
        </span>
      </div>
    </>
  )
}

function RincianTagihan() {
  const { billId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(studentBillQuery(billId))
  const bill = query.data
  const status = bill && billStatus(bill)
  const pending = bill ? pendingGatewayPayment(bill) : null

  return (
    <DetailScreen
      title="Rincian Tagihan"
      backLabel="Tagihan Siswa"
      backTo="/pengelola/laporan-keuangan/tagihan"
      desktopHeader="page"
      desktopActions="header"
      desktopWidth="wide"
      surface="default"
      className="gap-ns-2xl"
      footer={
        bill &&
        status !== "lunas" &&
        (pending ? (
          <Button variant="secondary" disabled>
            Catat Pembayaran Manual
          </Button>
        ) : (
          <Button
            variant="secondary"
            nativeButton={false}
            render={
              <Link
                to={`/pengelola/laporan-keuangan/tagihan/${billId}/bayar`}
              />
            }
          >
            Catat Pembayaran Manual
          </Button>
        ))
      }
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat rincian tagihan…" />
      ) : query.isError ? (
        isReportNotFoundError(query.error) ? (
          <DataState
            state="empty"
            title="Tagihan tidak ditemukan"
            description="Tagihan ini mungkin sudah dihapus atau tautannya keliru."
            action={{
              label: "Kembali ke Laporan Keuangan",
              onClick: () =>
                navigate("/pengelola/laporan-keuangan", { replace: true }),
            }}
          />
        ) : (
          <DataState
            state="error"
            title="Rincian tagihan gagal dimuat"
            description="Periksa koneksi Anda, lalu coba lagi."
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        )
      ) : bill && status ? (
        <>
          {pending && status !== "lunas" && (
            <AlertBanner
              status="info"
              title="Wali sedang membayar lewat aplikasi"
              description={`Transaksi ${pending.id} sebesar ${formatRupiah(pending.amount)} masih menunggu pembayaran${pending.expiresAt ? ` hingga ${format(pending.expiresAt, "d MMM, HH.mm", { locale: localeId })}` : ""}. Pembayaran manual bisa dicatat setelah transaksi itu berhasil, gagal, atau kedaluwarsa. Halaman ini diperbarui otomatis.`}
            />
          )}
          <Card size="compact" className="gap-ns-l">
            <div className="flex flex-col gap-ns-s">
              <div className="flex items-start justify-between gap-ns-m">
                <CardTitle>
                  {bill.studentName}, {monthLabel(bill.period)}
                </CardTitle>
                <div className="shrink-0">
                  <StatusBadge category="pembayaran" status={status} />
                </div>
              </div>
              <p className="text-caption leading-normal text-grayscale-text-caption">
                {bill.number}, wali: {bill.guardianName}
              </p>
            </div>

            <CardSectionDivider />

            <div className="@container">
              <div className="grid gap-ns-l @3xl:grid-cols-2 @3xl:gap-ns-3xl">
                <CardSection title="Perhitungan tagihan">
                  <dl className="flex flex-col gap-ns-s">
                    {bill.items.map((item, i) => (
                      <Row
                        key={`${item.subject}-${item.unitPrice}-${i}`}
                        label={`${item.subject}, ${item.sessions} sesi × ${formatRupiah(item.unitPrice)}`}
                        value={formatRupiah(item.sessions * item.unitPrice)}
                      />
                    ))}
                  </dl>
                  <TotalRow label="Total tagihan" value={billTotal(bill)} />
                </CardSection>

                <div className="flex flex-col gap-ns-l border-t border-grayscale-border-default pt-ns-l @3xl:border-t-0 @3xl:border-l @3xl:pt-0 @3xl:pl-ns-3xl">
                  <CardSection title="Pembayaran">
                    {bill.payments.length > 0 ? (
                      <dl className="flex flex-col gap-ns-s">
                        {bill.payments
                          .slice()
                          .sort(
                            (a, b) =>
                              b.createdAt.getTime() - a.createdAt.getTime()
                          )
                          .map((p) => {
                            const proof = proofOf(p)
                            return (
                              <Row
                                key={p.id}
                                label={paymentLabel(p)}
                                value={formatRupiah(p.amount)}
                                muted={p.status !== "berhasil"}
                                attachment={
                                  proof && (
                                    <AttachmentPreview
                                      variant="thumbnail"
                                      name={proof.name || "Bukti pembayaran"}
                                      src={resolveFileUrl(proof.url)}
                                    />
                                  )
                                }
                              />
                            )
                          })}
                      </dl>
                    ) : (
                      <p className="text-subtitle leading-normal text-grayscale-text-caption">
                        Belum ada pembayaran.
                      </p>
                    )}
                    <TotalRow
                      label="Sisa tagihan"
                      value={billRemaining(bill)}
                    />
                  </CardSection>
                </div>
              </div>
            </div>
          </Card>
        </>
      ) : null}
    </DetailScreen>
  )
}

export { RincianTagihan }
