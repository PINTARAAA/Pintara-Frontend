import type * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Link, useNavigate, useParams } from "react-router"

import {
  AlertBanner,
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
import { channelLabel } from "@/features/tagihan/lib"
import type { BillPayment } from "@/types/keuangan"
import { formatRupiah, formatDayMonth } from "@/lib/format"

/*
 * P8 · Rincian Tagihan · Figma "Laporan Keuangan / Rincian tagihan".
 *
 * Kartu judul (siswa · bulan, badge status, no. invoice · wali) →
 * Perhitungan tagihan (per mapel: sesi × tarif, total) → Pembayaran (tiap
 * transaksi, sisa tagihan). Bilah aksi: Catat Pembayaran Manual (selama
 * belum lunas).
 *
 * Desktop (Figma "… (Desktop)"): Page header "← Tagihan Siswa" dengan tombol
 * di kanan; kartu judul selebar konten, lalu Perhitungan tagihan dan
 * Pembayaran berdampingan (dua kolom sama lebar, jarak 24).
 */
const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })

const PAYMENT_STATUS: Record<BillPayment["status"], string> = {
  menunggu: "Menunggu pembayaran",
  berhasil: "Berhasil",
  kedaluwarsa: "Kedaluwarsa",
  gagal: "Gagal",
}

/*
 * "6 Des · VA BCA · Berhasil". Kanal Midtrans (channel) lebih spesifik
 * daripada metode; pembayaran yang dicatat pengelola diberi label manual.
 */
function paymentLabel(p: BillPayment) {
  const method = p.channel ? channelLabel(p.channel) : p.method
  const status =
    p.source === "pengelola" || p.manual
      ? "Dicatat manual"
      : PAYMENT_STATUS[p.status] ?? p.status
  return `${formatDayMonth(p.createdAt)} · ${method} · ${status}`
}

function Row({
  label,
  value,
}: {
  label: React.ReactNode
  value: React.ReactNode
}) {
  return (
    <div className="gap-ns-m flex items-center justify-between leading-normal">
      <dt className="text-subtitle text-grayscale-text-body">{label}</dt>
      <dd className="text-subtitle text-grayscale-text-title shrink-0 font-bold">
        {value}
      </dd>
    </div>
  )
}

function TotalRow({ label, value }: { label: string; value: number }) {
  return (
    <>
      <div aria-hidden="true" className="bg-grayscale-border-disabled h-px" />
      <div className="gap-ns-m flex items-center justify-between leading-normal">
        <span className="text-subtitle text-grayscale-text-title font-bold">
          {label}
        </span>
        <span className="text-body text-grayscale-text-title font-bold">
          {formatRupiah(value)}
        </span>
      </div>
    </>
  )
}

const card =
  "gap-ns-m border-grayscale-border-default bg-grayscale-surface-default p-ns-l flex flex-col rounded-(--comp-radius-md) border"

function RincianTagihan() {
  const { billId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(studentBillQuery(billId))
  const bill = query.data
  const status = bill && billStatus(bill)
  /* Wali sedang membayar lewat Midtrans: pencatatan manual ditahan */
  const pending = bill ? pendingGatewayPayment(bill) : null

  return (
    <DetailScreen
      title="Rincian Tagihan"
      backLabel="Tagihan Siswa"
      backTo="/pengelola/laporan-keuangan/tagihan"
      desktopHeader="page"
      desktopActions="header"
      desktopWidth="wide"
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
          <section
            aria-label="Ringkasan tagihan"
            className="gap-ns-s border-grayscale-border-default bg-grayscale-surface-default p-ns-l flex flex-col rounded-(--comp-radius-md) border leading-normal"
          >
            <div className="gap-ns-m flex items-start justify-between">
              <h2 className="text-subtitle text-grayscale-text-title font-bold">
                {bill.studentName} · {monthLabel(bill.period)}
              </h2>
              <StatusBadge category="pembayaran" status={status} />
            </div>
            <p className="text-caption text-grayscale-text-caption">
              {bill.number} · wali: {bill.guardianName}
            </p>
          </section>

          {/* Desktop: Perhitungan & Pembayaran berdampingan */}
          <div className="lg:gap-ns-2xl contents lg:grid lg:grid-cols-2 lg:items-start">
            <section className="gap-ns-m flex flex-col">
              <h2 className="text-body text-grayscale-text-title leading-normal font-bold">
                Perhitungan tagihan
              </h2>
              <div className={card}>
                <dl className="gap-ns-m flex flex-col">
                  {bill.items.map((item) => (
                    <Row
                      key={item.subject}
                      label={`${item.subject} · ${item.sessions} sesi × ${formatRupiah(item.unitPrice)}`}
                      value={formatRupiah(item.sessions * item.unitPrice)}
                    />
                  ))}
                </dl>
                <TotalRow label="Total tagihan" value={billTotal(bill)} />
              </div>
            </section>

            <section className="gap-ns-m flex flex-col">
              <h2 className="text-body text-grayscale-text-title leading-normal font-bold">
                Pembayaran
              </h2>
              <div className={card}>
                {bill.payments.length > 0 ? (
                  <dl className="gap-ns-m flex flex-col">
                    {bill.payments
                      .slice()
                      .sort(
                        (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
                      )
                      .map((p) => (
                        <Row
                          key={p.id}
                          label={paymentLabel(p)}
                          value={formatRupiah(
                            p.status === "berhasil" ? p.amount : 0
                          )}
                        />
                      ))}
                  </dl>
                ) : (
                  <p className="text-subtitle text-grayscale-text-caption leading-normal">
                    Belum ada pembayaran.
                  </p>
                )}
                <TotalRow label="Sisa tagihan" value={billRemaining(bill)} />
              </div>
            </section>
          </div>
        </>
      ) : null}
    </DetailScreen>
  )
}

export { RincianTagihan }
