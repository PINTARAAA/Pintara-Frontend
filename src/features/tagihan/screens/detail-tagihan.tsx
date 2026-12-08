import { useQuery } from "@tanstack/react-query"
import { useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  StatusBadge,
  Card,
  CardTitle,
  DataState,
} from "@/components"
import {
  billQuery,
  isNotFoundError,
  remainingOf,
  statusOf,
} from "@/features/tagihan/api"
import {
  BillBreakdown,
  CardSection,
  CardSectionDivider,
  PayButton,
} from "@/features/tagihan/components"
import { formatDue, formatPeriod } from "@/features/tagihan/lib"
import { formatRupiah, formatDate } from "@/lib/format"
import type { Bill } from "@/types/tagihan"

/*
 * W6 · Tagihan / Detail · kartu tagihan (periode, no. invoice · siswa,
 * badge, sisa H4, jatuh tempo) dan kartu "Rincian Biaya". Bilah aksi
 * "Bayar Rp…" selama belum lunas.
 *
 * Versi padat: satu kartu (judul + badge, no. invoice · siswa, sisa H4 +
 * jatuh tempo, lalu bagian Rincian biaya dipisah garis), lebar desktop
 * default 768px. Desktop: Page header (kembali "Tagihan", judul "Detail
 * Tagihan") dengan tombol Bayar di kanan.
 */
function DetailTagihan() {
  const { billId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(billQuery(billId))
  const bill = query.data
  const remaining = bill ? remainingOf(bill) : 0

  return (
    <DetailScreen
      title="Detail Tagihan"
      desktopHeader="page"
      backLabel="Tagihan"
      backTo="/wali/tagihan"
      desktopActions="header"
      className="lg:pt-ns-3xl"
      footer={bill && remaining > 0 && <PayButton bill={bill} />}
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat tagihan…" />
      ) : query.isError ? (
        isNotFoundError(query.error) ? (
          <DataState
            state="empty"
            title="Tagihan tidak ditemukan"
            description="Tagihan ini mungkin sudah tidak tersedia."
            action={{
              label: "Kembali ke Tagihan",
              onClick: () => navigate("/wali/tagihan", { replace: true }),
            }}
          />
        ) : (
          <DataState
            state="error"
            title="Tagihan gagal dimuat"
            description="Periksa koneksi Anda, lalu coba lagi."
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        )
      ) : bill ? (
        <BillCard bill={bill} />
      ) : null}
    </DetailScreen>
  )
}

function BillCard({ bill }: { bill: Bill }) {
  const remaining = remainingOf(bill)
  return (
    <Card size="compact" className="gap-ns-l">
      <div className="flex flex-col gap-ns-s leading-normal">
        <div className="flex items-start justify-between gap-ns-m">
          <div className="flex min-w-0 flex-col gap-ns-3xs">
            <CardTitle>Tagihan {formatPeriod(bill.period)}</CardTitle>
            <p className="text-caption text-grayscale-text-caption">
              {bill.number} · {bill.studentName}
            </p>
          </div>
          <div className="shrink-0">
            <StatusBadge category="pembayaran" status={statusOf(bill)} />
          </div>
        </div>
        <div className="flex flex-col gap-ns-3xs">
          <p className="text-h4 font-bold text-grayscale-text-title">
            {formatRupiah(remaining > 0 ? remaining : bill.total)}
          </p>
          <p className="text-caption text-grayscale-text-caption">
            {remaining > 0
              ? formatDue(bill, "long")
              : `Lunas · jatuh tempo ${formatDate(bill.dueDate)}`}
          </p>
        </div>
      </div>

      <CardSectionDivider />

      {/* "Rincian biaya": item per mapel, garis pemisah, total, dibayar, sisa */}
      <CardSection
        title="Rincian biaya"
        description="Dihitung dari sesi yang terjadwal pada periode ini."
      >
        <BillBreakdown bill={bill} showRemaining className="gap-ns-s" />
      </CardSection>
    </Card>
  )
}

export { DetailTagihan }
