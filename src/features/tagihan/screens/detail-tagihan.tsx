import { useQuery } from "@tanstack/react-query"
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
} from "@/components"
import {
  billQuery,
  isNotFoundError,
  remainingOf,
  statusOf,
} from "@/features/tagihan/api"
import { BillBreakdown } from "@/features/tagihan/components"
import { formatDue, formatPeriod } from "@/features/tagihan/lib"
import { formatRupiah, formatDate } from "@/lib/format"
import type { Bill } from "@/types/tagihan"

/*
 * W6 · Tagihan / Detail · kartu tagihan (periode, no. invoice · siswa,
 * badge, sisa H4, jatuh tempo) dan kartu "Rincian Biaya". Bilah aksi
 * "Bayar Rp…" selama belum lunas.
 *
 * Desktop (≥ lg, frame "Detail (Desktop)"): Page header (kembali "Tagihan",
 * judul "Detail Tagihan") dengan tombol Bayar di kanan; dua kartu
 * berdampingan (gap 24, sama tinggi).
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
      desktopWidth="wide"
      desktopActions="header"
      className="lg:pt-ns-3xl"
      footer={
        bill &&
        remaining > 0 && (
          <Button
            nativeButton={false}
            render={<Link to={`/wali/tagihan/${bill.id}/bayar`} />}
          >
            Bayar {formatRupiah(remaining)}
          </Button>
        )
      }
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
        <div className="contents lg:grid lg:grid-cols-2 lg:gap-ns-2xl">
          <BillCard bill={bill} />
          <CostBreakdown bill={bill} />
        </div>
      ) : null}
    </DetailScreen>
  )
}

function BillCard({ bill }: { bill: Bill }) {
  const remaining = remainingOf(bill)
  return (
    <Card size="compact">
      <CardHeader>
        <CardTitle>Tagihan {formatPeriod(bill.period)}</CardTitle>
        <CardDescription>
          {bill.number} · {bill.studentName}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <StatusBadge category="pembayaran" status={statusOf(bill)} />
        <p className="text-h4 font-bold text-grayscale-text-title">
          {formatRupiah(remaining > 0 ? remaining : bill.total)}
        </p>
        <p className="text-caption text-grayscale-text-caption">
          {remaining > 0
            ? formatDue(bill, "long")
            : `Lunas · jatuh tempo ${formatDate(bill.dueDate)}`}
        </p>
      </CardContent>
    </Card>
  )
}

/* "Rincian Biaya": item per mapel, garis pemisah, total, dibayar, sisa */
function CostBreakdown({ bill }: { bill: Bill }) {
  return (
    <Card size="compact">
      <CardHeader>
        <CardTitle>Rincian Biaya</CardTitle>
        <CardDescription>
          Dihitung dari sesi yang terjadwal pada periode ini.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <BillBreakdown bill={bill} showRemaining />
      </CardContent>
    </Card>
  )
}

export { DetailTagihan }
