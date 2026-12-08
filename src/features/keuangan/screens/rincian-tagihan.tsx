import type * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Link, useNavigate, useParams } from "react-router"

import {
  AlertBanner,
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
import { channelLabel } from "@/features/tagihan/lib"
import type { BillPayment } from "@/types/keuangan"
import { formatRupiah, formatDayMonth } from "@/lib/format"
import { cn } from "@/lib/styles"

/*
 * P8 · Rincian Tagihan · Figma "Laporan Keuangan / Rincian tagihan".
 *
 * Kartu judul (siswa · bulan, badge status, no. invoice · wali) →
 * Perhitungan tagihan (per mapel: sesi × tarif, total) → Pembayaran (tiap
 * transaksi, sisa tagihan). Bilah aksi: Catat Pembayaran Manual (selama
 * belum lunas).
 *
 * Versi padat: semuanya dalam satu kartu (judul + badge, lalu Perhitungan
 * dan Pembayaran dipisah garis), lebar konten desktop default 768px agar
 * nominal tidak terpisah jauh dari labelnya. Page header "← Tagihan Siswa"
 * dengan tombol di kanan.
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
 * daripada metode. Pembayaran yang dicatat pengelola diberi label manual;
 * status tetap ditampilkan bila tidak berhasil (mis. catatan manual yang
 * dibatalkan → "Dicatat manual · Gagal"), agar baris Rp0 tidak membingungkan.
 */
function paymentLabel(p: BillPayment) {
  const method = p.channel ? channelLabel(p.channel) : p.method
  const status = PAYMENT_STATUS[p.status] ?? p.status
  const isManual = p.source === "pengelola" || p.manual
  const parts = [formatDayMonth(p.createdAt), method]
  if (isManual) parts.push("Dicatat manual")
  if (!isManual || p.status !== "berhasil") parts.push(status)
  return parts.join(" · ")
}

function Row({
  label,
  value,
  muted = false,
}: {
  label: React.ReactNode
  value: React.ReactNode
  /* Transaksi yang tidak berhasil: nominal dicoret & diredupkan */
  muted?: boolean
}) {
  return (
    <div className="gap-ns-m flex items-start justify-between leading-normal">
      <dt className="text-subtitle text-grayscale-text-body">{label}</dt>
      <dd
        className={cn(
          "text-subtitle shrink-0 font-bold",
          muted
            ? "text-grayscale-text-caption line-through"
            : "text-grayscale-text-title",
        )}
      >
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

function Divider() {
  return <div aria-hidden="true" className="bg-grayscale-border-default h-px" />
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-caption text-grayscale-text-subtitle leading-normal font-bold">
      {children}
    </h3>
  )
}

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
            <div className="gap-ns-s flex flex-col">
              <div className="gap-ns-m flex items-start justify-between">
                <CardTitle>
                  {bill.studentName} · {monthLabel(bill.period)}
                </CardTitle>
                <div className="shrink-0">
                  <StatusBadge category="pembayaran" status={status} />
                </div>
              </div>
              <p className="text-caption text-grayscale-text-caption leading-normal">
                {bill.number} · wali: {bill.guardianName}
              </p>
            </div>

            <Divider />

            <section className="gap-ns-s flex flex-col">
              <SectionTitle>Perhitungan tagihan</SectionTitle>
              <dl className="gap-ns-s flex flex-col">
                {bill.items.map((item) => (
                  <Row
                    key={item.subject}
                    label={`${item.subject} · ${item.sessions} sesi × ${formatRupiah(item.unitPrice)}`}
                    value={formatRupiah(item.sessions * item.unitPrice)}
                  />
                ))}
              </dl>
              <TotalRow label="Total tagihan" value={billTotal(bill)} />
            </section>

            <Divider />

            <section className="gap-ns-s flex flex-col">
              <SectionTitle>Pembayaran</SectionTitle>
              {bill.payments.length > 0 ? (
                <dl className="gap-ns-s flex flex-col">
                  {bill.payments
                    .slice()
                    .sort(
                      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
                    )
                    .map((p) => (
                      <Row
                        key={p.id}
                        label={paymentLabel(p)}
                        value={formatRupiah(p.amount)}
                        muted={p.status !== "berhasil"}
                      />
                    ))}
                </dl>
              ) : (
                <p className="text-subtitle text-grayscale-text-caption leading-normal">
                  Belum ada pembayaran.
                </p>
              )}
              <TotalRow label="Sisa tagihan" value={billRemaining(bill)} />
            </section>
          </Card>
        </>
      ) : null}
    </DetailScreen>
  )
}

export { RincianTagihan }
