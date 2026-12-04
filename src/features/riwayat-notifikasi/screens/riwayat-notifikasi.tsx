import { BellIcon, SearchIcon } from "lucide-react"
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { format, subMonths } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Link, useSearchParams } from "react-router"

import {
  DetailScreen,
  Badge,
  Button,
  DataState,
  FilterBar,
  ListItem,
  toast,
} from "@/components"
import { ExpandableList } from "@/features/dashboard/components"
import { CHANNEL_LABEL } from "@/features/pengaturan-notifikasi/api"
import {
  KIND_LABEL,
  notificationLogsQuery,
  PERIODS,
  resendAllFailed,
} from "@/features/riwayat-notifikasi/api"
import { getErrorMessage } from "@/lib/api"
import type {
  LogFilter,
  LogNotificationKind,
  NotificationLog,
  Period,
} from "@/types/riwayat-notifikasi"
import { formatDayMonth } from "@/lib/format"
import { cn } from "@/lib/styles"

/*
 * P13 · Riwayat Notifikasi · Figma "Riwayat Notifikasi / Daftar",
 * "Terkirim ulang" dan "Tidak ditemukan".
 *
 * Pil Status · Jenis · Periode (filter aktif = chip ×) → Gagal terkirim · N
 * (Kirim ulang semua; ketuk → detail) → Terkirim. Disimpan di
 * ?status=…&jenis=…&periode=….
 *
 * Desktop (Figma "… (Desktop)"): Page header tanpa tautan kembali dengan
 * pil/chip filter di kanan; daftar selebar 760px rata kiri.
 */
const KINDS = Object.keys(KIND_LABEL) as LogNotificationKind[]
const time = (d: Date) => format(d, "HH.mm")

function periodLabel(period: Period, now = new Date()) {
  if (period === "hari-ini") return format(now, "d MMM yyyy", { locale: localeId })
  if (period === "7-hari") return "7 hari terakhir"
  return format(period === "bulan-ini" ? now : subMonths(now, 1), "MMMM yyyy", {
    locale: localeId,
  })
}

const names = (log: NotificationLog) => log.recipients.map((r) => r.name).join(", ")

function RiwayatNotifikasi() {
  const queryClient = useQueryClient()
  const [params, setParams] = useSearchParams()
  const statusParam = params.get("status")
  const kindParam = params.get("jenis") as LogNotificationKind | null
  const periodParam = params.get("periode") as Period | null
  const filter: LogFilter = {
    status: statusParam === "gagal" || statusParam === "terkirim" ? statusParam : undefined,
    kind: kindParam && KINDS.includes(kindParam) ? kindParam : undefined,
    period: periodParam && PERIODS.includes(periodParam) ? periodParam : "hari-ini",
  }
  const query = useQuery({
    ...notificationLogsQuery(filter),
    placeholderData: keepPreviousData,
  })

  const reset = () => setParams(new URLSearchParams(), { replace: true })
  const filtered = !!(filter.status || filter.kind || filter.period !== "hari-ini")

  const resendAll = useMutation({
    mutationFn: () => resendAllFailed(filter),
    networkMode: "always",
    onSuccess: ({ sent, stillFailed }) => {
      void queryClient.invalidateQueries({ queryKey: ["riwayat-notifikasi"] })
      if (sent.length === 0) {
        toast.error("Notifikasi masih gagal terkirim", {
          description: "Kontak penerima tidak valid. Perbarui kontaknya lalu kirim ulang.",
        })
      } else {
        toast.success(
          sent.length === 1 ? "Notifikasi terkirim ulang" : `${sent.length} notifikasi terkirim ulang`,
          {
            description: [
              `Status ke ${sent.join(", ")} diperbarui menjadi Terkirim.`,
              ...(stillFailed > 0 ? [`${stillFailed} masih gagal karena kontak tidak valid.`] : []),
            ].join(" "),
          }
        )
      }
    },
    onError: (error) =>
      toast.error("Kirim ulang gagal", { description: getErrorMessage(error) }),
  })

  const data = query.data
  const empty = data && data.failed.length === 0 && data.sent.length === 0

  /*
   * Status · Jenis · Tanggal → Filter button; filter aktif dengan × dan
   * "Hapus semua". Baris subheader di mobile, Page header di desktop.
   */
  const filters = (
    <FilterBar
      sheetTitle="Filter riwayat"
      filters={[
        {
          id: "status",
          label: "Status",
          value: filter.status ?? "",
          defaultValue: "",
          options: [
            { value: "", label: "Semua" },
            { value: "gagal", label: "Gagal" },
            { value: "terkirim", label: "Terkirim" },
          ],
        },
        {
          id: "jenis",
          label: "Jenis",
          value: filter.kind ?? "",
          defaultValue: "",
          options: [
            { value: "", label: "Semua" },
            ...KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] })),
          ],
        },
        {
          id: "periode",
          label: "Tanggal",
          value: filter.period,
          defaultValue: "hari-ini",
          valueLabel: periodLabel(filter.period),
          options: PERIODS.map((p) => ({
            value: p,
            label: p === "hari-ini" ? `Hari ini · ${periodLabel(p)}` : periodLabel(p),
          })),
        },
      ]}
      onChange={(patch) => {
        const next = new URLSearchParams(params)
        for (const [key, value] of Object.entries(patch)) {
          if (value && !(key === "periode" && value === "hari-ini")) next.set(key, value as string)
          else next.delete(key)
        }
        setParams(next, { replace: true })
      }}
    />
  )

  return (
    <DetailScreen
      title="Riwayat Notifikasi"
      backLabel={null}
      desktopHeader="page"
      desktopWidth="wide"
      desktopHeaderActions={filters}
      /* Desktop: baris filter pindah ke Page header */
      desktopSubheader="hidden"
      subheader={filters}
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat riwayat notifikasi…" />
      ) : query.isError || !data ? (
        <DataState
          state="error"
          title="Riwayat notifikasi gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : empty ? (
        <div className="gap-ns-l flex flex-col items-center">
          <DataState
            state="empty"
            icon={filtered ? <SearchIcon /> : <BellIcon />}
            className="w-full"
            title={filtered ? "Data log tidak ditemukan" : "Belum ada notifikasi"}
            description={
              filtered
                ? `Tidak ada notifikasi${filter.kind ? ` ${KIND_LABEL[filter.kind].toLowerCase()}` : ""}${filter.status ? ` yang ${filter.status === "gagal" ? "gagal" : "terkirim"}` : ""} ${filter.period === "7-hari" ? "dalam 7 hari terakhir" : `di ${periodLabel(filter.period)}`}.`
                : "Notifikasi yang dikirim hari ini akan muncul di sini."
            }
          />
          {filtered && (
            <Button variant="secondary" size="sm" onClick={reset}>
              Reset filter
            </Button>
          )}
        </div>
      ) : (
        <div
          aria-busy={query.isPlaceholderData}
          className={cn(
            "gap-ns-2xl flex flex-col transition-opacity lg:max-w-3xl",
            query.isPlaceholderData && "opacity-60"
          )}
        >
          {data.failed.length > 0 && (
            <section className="gap-ns-m flex flex-col">
              <div className="gap-ns-s flex items-center justify-between">
                <h2 className="text-body text-grayscale-text-title leading-normal font-bold">
                  Gagal terkirim · {data.failed.length}
                </h2>
                <Button
                  variant="tertiary"
                  size="sm"
                  className="-my-ns-s -mr-ns-l"
                  disabled={resendAll.isPending}
                  onClick={() => resendAll.mutate()}
                >
                  {resendAll.isPending ? "Mengirim…" : "Kirim ulang semua"}
                </Button>
              </div>
              <ExpandableList
                key={params.toString()}
                items={data.failed}
                renderItem={(l) => (
                  <ListItem
                    key={l.id}
                    title={KIND_LABEL[l.kind]}
                    description={[
                      `Ke ${names(l)}`,
                      CHANNEL_LABEL[l.channel],
                      ...(filter.period === "hari-ini" ? [] : [formatDayMonth(l.sentAt)]),
                      time(l.sentAt),
                      l.reasonShort ?? l.reason?.toLowerCase(),
                    ].join(" · ")}
                    chevron
                    badge={simulatedBadge(l)}
                    render={<Link to={`/pengelola/riwayat-notifikasi/${l.id}`} />}
                  />
                )}
              />
            </section>
          )}

          {data.sent.length > 0 && (
            <section className="gap-ns-m flex flex-col">
              <h2 className="text-body text-grayscale-text-title leading-normal font-bold">
                {filter.period === "hari-ini" ? "Terkirim hari ini" : `Terkirim · ${data.sent.length}`}
              </h2>
              <ExpandableList
                key={params.toString()}
                items={data.sent}
                renderItem={(l) => (
                  <ListItem
                    key={l.id}
                    title={KIND_LABEL[l.kind]}
                    description={[
                      `Ke ${names(l)}`,
                      ...(filter.period === "hari-ini" ? [] : [formatDayMonth(l.resentAt ?? l.sentAt)]),
                      l.resentAt ? `dikirim ulang ${time(l.resentAt)}` : time(l.sentAt),
                    ].join(" · ")}
                    badge={simulatedBadge(l)}
                    render={<Link to={`/pengelola/riwayat-notifikasi/${l.id}`} />}
                  />
                )}
              />
            </section>
          )}
        </div>
      )}
    </DetailScreen>
  )
}

/* Temuan #39: log yang hanya disimulasikan BE */
const simulatedBadge = (log: NotificationLog) =>
  log.simulated ? <Badge tone="info">Simulasi</Badge> : undefined

export { RiwayatNotifikasi }
