import { useQuery, type UseQueryResult } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import {
  CalendarIcon,
  CreditCardIcon,
  ReceiptIcon,
  TriangleAlertIcon,
  WalletIcon,
} from "lucide-react"
import { Link, useSearchParams } from "react-router"

import {
  Link as TextLink,
  TabScreen,
  StatusBadge,
  Button,
  DataState,
  ListItem,
  Tabs,
  TabsContent,
  TabsCount,
  TabsList,
  TabsTrigger,
} from "@/components"
import {
  DashboardList,
  ExpandableList,
  DashboardSection,
  NotificationButton,
} from "@/features/dashboard/components"

import { useUnreadNotifications } from "@/features/notifikasi/api"
import {
  billsQuery,
  daysUntilDue,
  paymentsQuery,
  remainingOf,
  statusOf,
} from "@/features/tagihan/api"
import {
  PAYMENT_STATUS,
  formatDue,
  formatMonth,
  formatPeriod,
  shortMethod,
} from "@/features/tagihan/lib"
import { firstName, formatRupiah } from "@/lib/format"
import { useExpandable } from "@/hooks"
import { cn } from "@/lib/styles"
import type { Bill, BillsOverview, Payment } from "@/types/tagihan"

/*
 * W6 · Tagihan (tab) · Figma "Tagihan / Daftar", "Tagihan / Kosong" dan
 * "Tagihan / Riwayat pembayaran".
 *
 * Tab "Tagihan": kartu "Segera dibayar" (tagihan paling mendesak: sisa,
 * peringatan jatuh tempo, tombol bayar) · "Tagihan lain" · catatan.
 * Tab "Riwayat Pembayaran": transaksi dikelompokkan per bulan.
 * Tab aktif disimpan di ?tab=riwayat.
 *
 * Desktop (≥ lg, frame "… (Desktop)"): halaman putih, Page header
 * "Tagihan" (lonceng di sidebar), Tabs 400px dengan jumlah tagihan aktif.
 * Tab Tagihan: "Segera dibayar" di kolom utama, "Tagihan lain" + catatan di
 * kolom samping 400px (jarak 40). Riwayat: satu kolom maks. 760px.
 * Kosong: kartu Data state 480px di tengah halaman.
 */
type TabValue = "tagihan" | "riwayat"

function Tagihan() {
  const unreadNotifications = useUnreadNotifications()
  const [params, setParams] = useSearchParams()
  const tab: TabValue = params.get("tab") === "riwayat" ? "riwayat" : "tagihan"
  const bills = useQuery(billsQuery())
  const activeBills = bills.data
    ? (bills.data.priority ? 1 : 0) + bills.data.others.length
    : 0

  return (
    <Tabs
      value={tab}
      onValueChange={(value) =>
        setParams(value === "riwayat" ? { tab: "riwayat" } : {}, {
          replace: true,
        })
      }
      className="contents"
    >
      <TabScreen
        title="Tagihan"
        action={
          <NotificationButton
            to="/wali/notifikasi"
            unread={unreadNotifications}
          />
        }
        desktopHeader="page"
        subheader={
          <TabsList className="w-full border-b border-grayscale-border-default *:-mb-px lg:w-100">
            <TabsTrigger value="tagihan">
              Tagihan
              {/* Jumlah tagihan aktif: hanya desktop (Figma "Daftar (Desktop)") */}
              {activeBills > 0 && (
                <TabsCount className="max-lg:hidden">{activeBills}</TabsCount>
              )}
            </TabsTrigger>
            <TabsTrigger value="riwayat">Riwayat Pembayaran</TabsTrigger>
          </TabsList>
        }
      >
        <TabsContent value="tagihan" className="flex flex-col">
          <BillsPanel query={bills} />
        </TabsContent>
        <TabsContent value="riwayat" className="flex flex-col">
          <PaymentsPanel />
        </TabsContent>
      </TabScreen>
    </Tabs>
  )
}

/* ---------- Tab Tagihan ---------- */

function BillsPanel({ query }: { query: UseQueryResult<BillsOverview> }) {
  if (query.isPending) {
    return <DataState state="loading" loadingLabel="Memuat tagihan…" />
  }
  if (query.isError) {
    return (
      <DataState
        state="error"
        title="Tagihan gagal dimuat"
        description="Periksa koneksi Anda, lalu coba lagi."
        action={{ label: "Coba lagi", onClick: () => query.refetch() }}
      />
    )
  }

  const { priority, others } = query.data
  if (!priority) {
    return (
      <div className="flex flex-1 flex-col justify-center">
        <DataState
          state="empty"
          icon={<WalletIcon />}
          title="Belum ada tagihan"
          description="Tagihan les akan muncul di sini setiap awal periode."
        />
      </div>
    )
  }

  /*
   * Tagihan dari lebih dari satu anak: nama depan anak ikut tampil agar dua
   * "Tagihan Desember" bisa dibedakan tanpa dibuka (sama seperti Absensi).
   */
  const multipleStudents =
    new Set([priority, ...others].map((bill) => bill.studentName)).size > 1
  const studentOf = (bill: Bill) =>
    multipleStudents ? firstName(bill.studentName) : undefined

  /*
   * Mobile: satu kolom (Segera dibayar · Tagihan lain · catatan). Desktop:
   * Segera dibayar di kolom kiri membentang dua baris; Tagihan lain dan
   * catatan mengisi kolom kanan 400px.
   */
  return (
    <div className="grid gap-ns-2xl wide:grid-cols-[minmax(0,1fr)_25rem] wide:grid-rows-[auto_1fr] lg:items-start lg:gap-x-ns-4xl lg:gap-y-ns-l">
      <DashboardSection title="Segera dibayar" className="wide:row-span-2">
        <PriorityBill bill={priority} studentName={studentOf(priority)} />
      </DashboardSection>

      {others.length > 0 && (
        <DashboardSection title="Tagihan lain" className="wide:col-start-2">
          <DashboardList>
            {others.map((bill) => (
              <ListItem
                key={bill.id}
                icon={<ReceiptIcon />}
                title={formatPeriod(bill.period)}
                description={[studentOf(bill), formatDue(bill, "short")]
                  .filter(Boolean)
                  .join(" · ")}
                trailingText={formatRupiah(remainingOf(bill))}
                chevron
                render={<Link to={`/wali/tagihan/${bill.id}`} />}
              />
            ))}
          </DashboardList>
        </DashboardSection>
      )}

      <p className="text-center text-caption leading-normal text-grayscale-text-caption wide:col-start-2">
        Tagihan yang sudah lunas tersimpan di Riwayat Pembayaran.
      </p>
    </div>
  )
}

/*
 * Kartu "Priority bill": padding 20, gap 16. Header (periode + badge) ·
 * sisa tagihan H3 · pil jatuh tempo (Secondary/Surface/subtitle bila lewat)
 * · Bayar (Primary) + Lihat rincian (Tertiary small).
 */
function PriorityBill({
  bill,
  studentName,
}: {
  bill: Bill
  /* Nama depan anak; diisi hanya bila tagihan berasal dari >1 anak */
  studentName?: string
}) {
  const remaining = remainingOf(bill)
  const overdue = daysUntilDue(bill) < 0

  return (
    <div className="flex flex-col gap-ns-l rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-xl">
      <div className="flex items-center justify-between gap-ns-s">
        <p className="text-subtitle leading-normal font-bold text-grayscale-text-title">
          Tagihan {formatPeriod(bill.period)}
          {studentName && ` · ${studentName}`}
        </p>
        <StatusBadge category="pembayaran" status={statusOf(bill)} />
      </div>

      <div className="flex flex-col gap-ns-2xs leading-normal">
        <p className="text-caption text-grayscale-text-caption">Sisa tagihan</p>
        <p className="text-h3 font-bold text-grayscale-text-title">
          {formatRupiah(remaining)}
        </p>
        <p className="text-caption text-grayscale-text-caption">
          {bill.paid > 0
            ? `Sudah dibayar ${formatRupiah(bill.paid)} dari ${formatRupiah(bill.total)}`
            : `Total tagihan ${formatRupiah(bill.total)}`}
        </p>
      </div>

      <p
        className={cn(
          "flex items-center gap-ns-s rounded-full px-ns-m py-ns-s text-caption leading-normal font-bold",
          overdue
            ? "bg-secondary-surface-subtitle text-secondary-text-label"
            : "bg-grayscale-surface-subtitle text-grayscale-text-body"
        )}
      >
        {overdue ? (
          <TriangleAlertIcon aria-hidden="true" className="size-4 shrink-0" />
        ) : (
          <CalendarIcon aria-hidden="true" className="size-4 shrink-0" />
        )}
        {formatDue(bill, "long")}
      </p>

      <div className="flex flex-col items-center gap-ns-2xs">
        <Button
          className="w-full"
          nativeButton={false}
          render={<Link to={`/wali/tagihan/${bill.id}/bayar`} />}
        >
          Bayar {formatRupiah(remaining)}
        </Button>
        <TextLink
          size="sm"
          chevron
          render={<Link to={`/wali/tagihan/${bill.id}`} />}
        >
          Lihat rincian
        </TextLink>
      </div>
    </div>
  )
}

/* ---------- Tab Riwayat Pembayaran ---------- */

function PaymentsPanel() {
  const query = useQuery(paymentsQuery())

  if (query.isPending) {
    return (
      <DataState state="loading" loadingLabel="Memuat riwayat pembayaran…" />
    )
  }
  if (query.isError) {
    return (
      <DataState
        state="error"
        title="Riwayat gagal dimuat"
        description="Periksa koneksi Anda, lalu coba lagi."
        action={{ label: "Coba lagi", onClick: () => query.refetch() }}
      />
    )
  }
  if (query.data.length === 0) {
    return (
      <div className="flex flex-1 flex-col justify-center">
        <DataState
          state="empty"
          icon={<WalletIcon />}
          title="Belum ada pembayaran"
          description="Pembayaran yang Anda lakukan akan tersimpan di sini."
        />
      </div>
    )
  }

  /* Kelompokkan per bulan transaksi: "November 2026" */
  const groups = new Map<string, Payment[]>()
  for (const payment of query.data) {
    const key = formatPeriod(payment.createdAt)
    groups.set(key, [...(groups.get(key) ?? []), payment])
  }

  return <PaymentGroups groups={[...groups]} />
}

/* Bulan yang tampil sebelum "Tampilkan bulan sebelumnya" */
const MONTHS_PREVIEW = 3

/*
 * Riwayat ringkas: 3 bulan terbaru, tiap bulan 5 transaksi pertama +
 * "Lihat selengkapnya"; bulan lebih lama dibuka lewat tombol di bawah.
 */
function PaymentGroups({ groups }: { groups: [string, Payment[]][] }) {
  const months = useExpandable(groups, MONTHS_PREVIEW)
  return (
    <div className="flex flex-col gap-ns-2xl lg:max-w-190">
      {months.visible.map(([month, items]) => (
        <DashboardSection key={month} title={month}>
          <ExpandableList
            items={items}
            renderItem={(payment) => {
              const status = PAYMENT_STATUS[payment.status]
              return (
                <ListItem
                  key={payment.id}
                  render={
                    <Link
                      to={`/wali/tagihan/pembayaran/${encodeURIComponent(payment.id)}`}
                    />
                  }
                  icon={<CreditCardIcon />}
                  title={formatRupiah(payment.amount)}
                  description={`Tagihan ${formatMonth(payment.billPeriod)}${payment.studentName ? ` · ${payment.studentName}` : ""} · ${shortMethod(payment.method)} · ${format(payment.paidAt ?? payment.createdAt, "d MMM, HH.mm", { locale: localeId })}`}
                  badge={
                    <span
                      className={cn(
                        "text-subtitle font-bold whitespace-nowrap",
                        status.className
                      )}
                    >
                      {status.label}
                    </span>
                  }
                />
              )
            }}
          />
        </DashboardSection>
      ))}
      {months.hidden > 0 && (
        <Button
          variant="tertiary"
          size="sm"
          className="w-fit self-center"
          aria-expanded={months.expanded}
          onClick={months.toggle}
        >
          {months.expanded
            ? "Ringkas"
            : `Tampilkan bulan sebelumnya (${months.hidden} bulan)`}
        </Button>
      )}
    </div>
  )
}

export { Tagihan }
