import { useQuery, type UseQueryResult } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import {
  CalendarIcon,
  CreditCardIcon,
  ReceiptIcon,
  TriangleAlertIcon,
  WalletIcon,
  XIcon,
} from "lucide-react"
import { useState } from "react"
import { Link, useSearchParams } from "react-router"

import {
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

import { useUnreadNotifications } from "@/features/notifikasi/hooks"
import {
  billsQuery,
  daysUntilDue,
  paymentResultQuery,
  paymentsQuery,
  remainingOf,
  statusOf,
} from "@/features/tagihan/api"
import {
  BillBreakdown,
  BillDetailCard,
  BillSessions,
  PayButton,
  PaymentActions,
  PaymentDetailBody,
} from "@/features/tagihan/components"
import {
  PAYMENT_STATUS,
  formatDue,
  formatMonth,
  formatPeriod,
  shortMethod,
} from "@/features/tagihan/lib"
import { firstName, formatRupiah } from "@/lib/format"
import { WIDE_DESKTOP_QUERY, useExpandable, useMediaQuery } from "@/hooks"
import { cn } from "@/lib/styles"
import type { Bill, BillsOverview, Payment } from "@/types/tagihan"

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

function BillsPanel({ query }: { query: UseQueryResult<BillsOverview> }) {
  const [params, setParams] = useSearchParams()
  const sideBySide = useMediaQuery(WIDE_DESKTOP_QUERY)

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

  const multipleStudents =
    new Set([priority, ...others].map((bill) => bill.studentName)).size > 1
  const studentOf = (bill: Bill) =>
    multipleStudents ? firstName(bill.studentName) : undefined

  const selectedId = sideBySide ? params.get("tagihan") : null
  const shown =
    [priority, ...others].find((bill) => bill.id === selectedId) ?? priority
  const rest = [priority, ...others].filter((bill) => bill.id !== shown.id)
  const select = (id: string) =>
    setParams(id === priority.id ? {} : { tagihan: id }, { replace: true })

  return (
    <div className="grid gap-ns-2xl lg:items-start lg:gap-x-ns-4xl lg:gap-y-ns-l wide:grid-cols-[minmax(0,1fr)_25rem] wide:grid-rows-[auto_1fr]">
      <DashboardSection
        title={shown.id === priority.id ? "Segera dibayar" : "Detail tagihan"}
        className="wide:row-span-2"
      >
        <PriorityBill key={shown.id} bill={shown} />
      </DashboardSection>

      {rest.length > 0 && (
        <DashboardSection title="Tagihan lain" className="wide:col-start-2">
          <DashboardList>
            {rest.map((bill) => (
              <ListItem
                key={bill.id}
                icon={<ReceiptIcon />}
                title={formatPeriod(bill.period)}
                description={[studentOf(bill), formatDue(bill, "short")]
                  .filter(Boolean)
                  .join(". ")}
                trailingText={formatRupiah(remainingOf(bill))}
                chevron
                render={
                  <Link
                    to={`/wali/tagihan/${bill.id}`}
                    onClick={(event) => {
                      if (!sideBySide) return
                      event.preventDefault()
                      select(bill.id)
                    }}
                  />
                }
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

function PriorityBill({ bill }: { bill: Bill }) {
  const remaining = remainingOf(bill)
  const overdue = daysUntilDue(bill) < 0

  return (
    <div className="flex flex-col gap-ns-l rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-xl">
      <div className="flex items-start justify-between gap-ns-s">
        <div className="flex min-w-0 flex-col gap-ns-2xs leading-normal">
          <p className="text-subtitle font-bold text-grayscale-text-title">
            Tagihan {formatPeriod(bill.period)}
          </p>
          <p className="text-caption text-grayscale-text-caption">
            {bill.number}, {bill.studentName}
          </p>
        </div>
        <StatusBadge category="pembayaran" status={statusOf(bill)} />
      </div>

      <div className="flex flex-col gap-ns-2xs leading-normal">
        <p className="text-caption text-grayscale-text-caption">Sisa tagihan</p>
        <p className="text-h3 font-bold text-grayscale-text-title">
          {formatRupiah(remaining)}
        </p>
      </div>

      <BillBreakdown bill={bill} />

      <BillSessions bill={bill} />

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

      <PayButton bill={bill} className="w-full" />
    </div>
  )
}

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

  const groups = new Map<string, Payment[]>()
  for (const payment of query.data) {
    const key = formatPeriod(payment.createdAt)
    groups.set(key, [...(groups.get(key) ?? []), payment])
  }

  return <PaymentGroups groups={[...groups]} />
}

const MONTHS_PREVIEW = 3

function PaymentGroups({ groups }: { groups: [string, Payment[]][] }) {
  const months = useExpandable(groups, MONTHS_PREVIEW)
  const [params, setParams] = useSearchParams()
  const sideBySide = useMediaQuery(WIDE_DESKTOP_QUERY)
  const selectedId = params.get("pembayaran")

  const select = (id: string) =>
    setParams(
      id === selectedId
        ? { tab: "riwayat" }
        : { tab: "riwayat", pembayaran: id },
      { replace: true }
    )

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-start lg:gap-x-ns-3xl">
      <div className="flex flex-col gap-ns-2xl">
        {months.visible.map(([month, items]) => (
          <DashboardSection key={month} title={month}>
            <ExpandableList
              items={items}
              renderItem={(payment) => {
                const status = PAYMENT_STATUS[payment.status]
                return (
                  <ListItem
                    key={payment.id}
                    aria-current={
                      sideBySide && payment.id === selectedId ? true : undefined
                    }
                    className={cn(
                      sideBySide &&
                        payment.id === selectedId &&
                        "bg-primary-surface-subtitle"
                    )}
                    render={
                      <Link
                        to={`/wali/tagihan/pembayaran/${encodeURIComponent(payment.id)}`}
                        onClick={(event) => {
                          if (!sideBySide) return
                          event.preventDefault()
                          select(payment.id)
                        }}
                      />
                    }
                    icon={<CreditCardIcon />}
                    title={formatRupiah(payment.amount)}
                    description={`Tagihan ${formatMonth(payment.billPeriod)}${payment.studentName ? `, ${payment.studentName}` : ""}, ${shortMethod(payment.method)}, ${format(payment.paidAt ?? payment.createdAt, "d MMM, HH.mm", { locale: localeId })}`}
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
      {sideBySide &&
        (selectedId ? (
          <PaymentPanel
            key={selectedId}
            id={selectedId}
            onClose={() => select(selectedId)}
          />
        ) : (
          <DashboardSection title="Detail pembayaran">
            <p className="rounded-(--comp-radius-md) border border-dashed border-grayscale-border-default px-ns-l py-ns-3xl text-center text-subtitle leading-normal text-grayscale-text-caption">
              Pilih salah satu pembayaran untuk melihat detailnya.
            </p>
          </DashboardSection>
        ))}
    </div>
  )
}

function PaymentPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const query = useQuery(paymentResultQuery(id))
  const result = query.data
  const [billOpen, setBillOpen] = useState(false)

  return (
    <aside
      aria-label="Detail pembayaran"
      className="sticky top-ns-l flex flex-col gap-ns-2xl"
    >
      <DashboardSection
        title="Detail pembayaran"
        headerAction={
          <Button
            variant="tertiary"
            size="icon-xs"
            aria-label="Tutup detail pembayaran"
            onClick={onClose}
          >
            <XIcon aria-hidden="true" />
          </Button>
        }
      >
        {query.isPending ? (
          <DataState state="loading" loadingLabel="Memuat pembayaran…" />
        ) : query.isError ? (
          <DataState
            state="error"
            title="Pembayaran gagal dimuat"
            description="Periksa koneksi Anda, lalu coba lagi."
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        ) : result ? (
          <PaymentDetailBody
            result={result}
            actions={
              <PaymentActions
                result={result}
                size="sm"
                billOpen={billOpen}
                onToggleBill={() => setBillOpen((open) => !open)}
              />
            }
          />
        ) : null}
      </DashboardSection>

      {result && billOpen && (
        <DashboardSection title="Detail tagihan">
          <BillDetailCard
            bill={result.bill}
            actions={
              remainingOf(result.bill) > 0 ? (
                <PayButton bill={result.bill} size="sm" />
              ) : undefined
            }
          />
        </DashboardSection>
      )}
    </aside>
  )
}

export { Tagihan }
