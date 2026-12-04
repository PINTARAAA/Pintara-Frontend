import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { WalletIcon } from "lucide-react"
import { Link } from "react-router"

import { DetailScreen, Badge, DataState, ListItem, StatusBadge } from "@/components"
import { ExpandableList } from "@/features/dashboard/components"
import { tutorHonorsQuery } from "@/features/keuangan/api"
import { formatRupiah, parseMonth } from "@/lib/format"
import type { TutorHonorSummary } from "@/types/keuangan"

/*
 * T9 · Honor (tutor, temuan #50) · `/tutor/honor`, dibuka dari Akun tutor.
 *
 * Daftar honor per bulan yang sudah dihitung pengelola (terbaru dulu):
 * bulan, jumlah sesi, total, status pembayaran, dan penanda bila tutor
 * belum mengonfirmasi honor yang sudah dibayar. Ketuk → Rincian Honor.
 */
const monthLabel = (value: string) => {
  const date = parseMonth(value)
  return date ? format(date, "MMMM yyyy", { locale: localeId }) : value
}

const description = (h: TutorHonorSummary) =>
  [
    `${h.sessions} sesi · ${formatRupiah(h.total)}`,
    h.status === "sebagian" && `dibayar ${formatRupiah(h.paidAmount)}`,
  ]
    .filter(Boolean)
    .join(" · ")

function HonorTutor() {
  const query = useQuery(tutorHonorsQuery())

  return (
    <DetailScreen
      title="Honor"
      backLabel="Akun"
      backTo="/tutor/akun"
      desktopHeader="page"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat honor…" />
      ) : query.isError ? (
        <DataState
          state="error"
          title="Honor gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : query.data.length === 0 ? (
        <DataState
          state="empty"
          title="Belum ada honor"
          description="Honor muncul setelah Pengelola LBB menghitung rekap dari presensi yang sudah final."
        />
      ) : (
        <>
          <ExpandableList
            items={query.data}
            renderItem={(h) => (
              <ListItem
                key={h.month}
                icon={<WalletIcon />}
                title={monthLabel(h.month)}
                description={description(h)}
                badge={
                  h.status !== "belum_bayar" && !h.confirmedAt ? (
                    <Badge tone="warning">Perlu konfirmasi</Badge>
                  ) : (
                    <StatusBadge category="pembayaran" status={h.status} />
                  )
                }
                chevron
                render={<Link to={`/tutor/honor/${h.month}`} />}
              />
            )}
          />
          <p className="text-caption text-grayscale-text-caption leading-normal">
            Honor = sesi dengan presensi final × tarif per sesi. Dana dibayar
            di luar aplikasi; PINTARA hanya mencatatnya.
          </p>
        </>
      )}
    </DetailScreen>
  )
}

export { HonorTutor }
