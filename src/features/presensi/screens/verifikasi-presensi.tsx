import * as React from "react"
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import {
  ClipboardCheckIcon,
  ClockIcon,
  PencilLineIcon,
  TriangleAlertIcon,
  UserIcon,
} from "lucide-react"
import { Link, useNavigate, useSearchParams } from "react-router"

import {
  DetailScreen,
  ConfirmDialog,
  Button,
  DataState,
  FilterBar,
  ListItem,
  StackedProgressBar,
  toast,
} from "@/components"
import {
  DashboardList,
  DashboardSection,
  ExpandableList,
} from "@/features/dashboard/components"
import {
  correctionsQuery,
  finalizeAttendance,
  finalOverviewQuery,
  tutorShortName,
} from "@/features/presensi/api"
import type { FinalOverview } from "@/types/presensi"
import { getErrorMessage, queryKeys } from "@/lib/api"
import { firstName, formatWeekdayDate, parseMonth } from "@/lib/format"
import { cn } from "@/lib/styles"

const monthKey = (d: Date) => format(d, "yyyy-MM")
const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })
const monthName = (d: Date) => format(d, "MMMM", { locale: localeId })

function VerifikasiPresensi() {
  const [params, setParams] = useSearchParams()
  const month = parseMonth(params.get("bulan"))
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const query = useQuery({
    ...finalOverviewQuery(month),
    placeholderData: keepPreviousData,
  })
  const data = query.data
  const corrections = useQuery(correctionsQuery("menunggu")).data ?? []
  const [confirmOpen, setConfirmOpen] = React.useState(false)

  const periodPill = data && (
    <FilterBar
      showClearAll={false}
      sheetTitle="Periode"
      filters={[
        {
          id: "value",
          label: "Periode",
          value: monthKey(data.month),
          defaultValue: monthKey(data.months[0] ?? data.month),
          options: data.months.map((m) => ({
            value: monthKey(m),
            label: monthLabel(m),
          })),
        },
      ]}
      onChange={({ value }) =>
        setParams(
          value === monthKey(data.months[0]) ? {} : { bulan: value as string },
          { replace: true }
        )
      }
    />
  )

  const finalize = useMutation({
    mutationFn: () => finalizeAttendance(data?.month ?? new Date()),
    networkMode: "always",
    onSuccess: (count) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.presensi.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifikasi.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
      toast.success(`${count} presensi terverifikasi final`, {
        description: `Rekap honor ${monthName(data?.month ?? new Date())} siap dihitung.`,
      })
    },
    onError: (error) =>
      toast.error("Verifikasi gagal", {
        description: getErrorMessage(error),
      }),
  })

  return (
    <DetailScreen
      title="Verifikasi Presensi"
      backLabel={null}
      desktopHeader="page"
      desktopActions="header"
      desktopWidth="wide"
      desktopHeaderActions={periodPill}
      footer={
        data &&
        (data.ready > 0 ? (
          <Button
            onClick={() => setConfirmOpen(true)}
            disabled={finalize.isPending || query.isPlaceholderData}
          >
            {finalize.isPending
              ? "Memverifikasi…"
              : `Verifikasi ${data.ready} Presensi`}
          </Button>
        ) : (
          <Button onClick={() => navigate("/pengelola/keuangan")}>
            Hitung Rekap Honor
          </Button>
        ))
      }
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat presensi…" />
      ) : query.isError ? (
        <DataState
          state="error"
          title="Presensi gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : data ? (
        <div
          aria-busy={query.isPlaceholderData}
          className={cn(
            "flex flex-col gap-ns-2xl transition-opacity lg:grid lg:items-start lg:gap-x-ns-4xl wide:grid-cols-[minmax(0,1fr)_420px]",
            query.isPlaceholderData && "opacity-60"
          )}
        >
          <div className="lg:hidden">{periodPill}</div>

          <SummaryCard
            data={data}
            className="wide:col-start-2 wide:row-start-1"
          />

          <div className="grid gap-ns-2xl lg:contents">
            <div className="flex flex-col gap-ns-2xl wide:col-start-1 wide:row-span-2 wide:row-start-1">
              {corrections.length > 0 && (
                <DashboardSection
                  title={`Koreksi dari tutor · ${corrections.length}`}
                >
                  <ExpandableList
                    key={monthKey(data.month)}
                    items={corrections}
                    renderItem={(c) => (
                      <ListItem
                        key={c.id}
                        icon={<PencilLineIcon />}
                        title={`${c.subject} · ${firstName(c.studentName)} × ${c.tutorName
                          .split(" ")
                          .slice(0, 2)
                          .join(" ")}`}
                        description={`${c.start ? `${formatWeekdayDate(c.start)} · ` : ""}“${shortReason(c.reason)}”`}
                        chevron
                        render={
                          <Link to={`/pengelola/koreksi-presensi/${c.id}`} />
                        }
                      />
                    )}
                  />
                </DashboardSection>
              )}

              {data.objections.length > 0 && (
                <DashboardSection title="Keberatan wali">
                  <ExpandableList
                    key={monthKey(data.month)}
                    items={data.objections}
                    renderItem={(s) => (
                      <ListItem
                        key={s.id}
                        icon={<TriangleAlertIcon />}
                        title={[
                          `${s.subject} · ${firstName(s.student.name)}`,
                          tutorShortName(s),
                        ]
                          .filter(Boolean)
                          .join(" × ")}
                        description={`${formatWeekdayDate(s.start)} · “${shortReason(s.record?.objection?.reason)}”`}
                        chevron
                        render={
                          <Link to={`/pengelola/presensi/keberatan/${s.id}`} />
                        }
                      />
                    )}
                  />
                </DashboardSection>
              )}

              {data.ready > 0 && (
                <DashboardSection
                  title={`Siap diverifikasi · ${data.ready}`}
                  className="lg:order-first"
                >
                  <ExpandableList
                    key={monthKey(data.month)}
                    items={data.readyByTutor}
                    renderItem={(t) => (
                      <ListItem
                        key={t.tutor}
                        icon={<UserIcon />}
                        title={t.tutor}
                        description={`${t.count} presensi lengkap`}
                        trailingText={t.count}
                      />
                    )}
                  />
                </DashboardSection>
              )}
            </div>

            <div className="flex flex-col gap-ns-m wide:col-start-2 wide:row-start-2">
              {data.waiting + data.notCollected > 0 && (
                <DashboardSection
                  title={`Belum lengkap · ${data.waiting + data.notCollected}`}
                >
                  <DashboardList>
                    {data.waiting > 0 && (
                      <ListItem
                        icon={<ClockIcon />}
                        title="Menunggu validasi wali"
                        description="Pengingat terkirim ke wali"
                        trailingText={data.waiting}
                      />
                    )}
                    {data.notCollected > 0 && (
                      <ListItem
                        icon={<ClipboardCheckIcon />}
                        title="Belum dikumpulkan tutor"
                        description="Pengingat otomatis aktif"
                        trailingText={data.notCollected}
                      />
                    )}
                  </DashboardList>
                </DashboardSection>
              )}
              <p className="text-caption leading-normal text-grayscale-text-caption">
                Presensi yang belum lengkap tidak bisa diverifikasi final dan
                tidak dihitung ke rekap honor.
              </p>
            </div>
          </div>

          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            showDismiss={false}
            title={`Verifikasi final ${data.ready} presensi?`}
            description={`Presensi akan dihitung ke rekap honor ${monthName(data.month)} dan tidak bisa lagi diubah oleh tutor.`}
            confirmLabel="Verifikasi"
            onConfirm={async () => {
              await finalize.mutateAsync().catch(() => undefined)
            }}
          />
        </div>
      ) : null}
    </DetailScreen>
  )
}

function shortReason(reason?: string) {
  if (!reason) return "-"
  const first = reason.split(/[,.]/)[0].trim()
  return first.length > 40 ? `${first.slice(0, 38)}…` : first
}

function SummaryCard({
  data,
  className,
}: {
  data: FinalOverview
  className?: string
}) {
  const subtitle =
    data.ready > 0
      ? `${data.ready} presensi lengkap siap diverifikasi`
      : data.final === data.total
        ? "Semua presensi bulan ini sudah final"
        : "Semua presensi lengkap sudah diverifikasi"

  return (
    <section
      aria-label="Ringkasan presensi"
      className={cn(
        "flex flex-col gap-ns-m rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-l leading-normal",
        className
      )}
    >
      <div className="flex flex-col gap-ns-s">
        <p className="text-body font-bold text-grayscale-text-title">
          {data.final} dari {data.total} presensi final
        </p>
        <p className="text-caption text-grayscale-text-caption">{subtitle}</p>
      </div>
      <StackedProgressBar
        total={data.total}
        showLegend
        remainderLabel="Belum dikumpulkan"
        segments={(
          [
            { label: "Final", value: data.final, tone: "success" },
            { label: "Siap diverifikasi", value: data.ready, tone: "primary" },
            { label: "Menunggu wali", value: data.waiting, tone: "warning" },
            { label: "Keberatan", value: data.disputed, tone: "error" },
          ] as const
        ).filter((s) => s.label === "Final" || s.value > 0)}
      />
    </section>
  )
}

export { VerifikasiPresensi }
