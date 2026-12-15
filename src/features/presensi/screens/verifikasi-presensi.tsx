import * as React from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { PencilLineIcon, TriangleAlertIcon, UserIcon } from "lucide-react"
import { Link, useNavigate, useSearchParams } from "react-router"

import {
  DetailScreen,
  ConfirmDialog,
  Badge,
  Button,
  DataState,
  FilterBar,
  ListItem,
} from "@/components"
import {
  DashboardSection,
  ExpandableList,
} from "@/features/dashboard/components"
import {
  correctionsQuery,
  finalOverviewQuery,
  tutorShortName,
} from "@/features/presensi/api"
import { VerifikasiSummary } from "@/features/presensi/components"
import { useFinalizeAttendance } from "@/features/presensi/hooks"
import { monthName } from "@/features/presensi/lib"
import { firstName, formatWeekdayDate, parseMonth } from "@/lib/format"
import { cn } from "@/lib/styles"

const monthKey = (d: Date) => format(d, "yyyy-MM")
const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })

function VerifikasiPresensi() {
  const [params, setParams] = useSearchParams()
  const month = parseMonth(params.get("bulan"))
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

  const finalize = useFinalizeAttendance(data?.month)

  const review: ReviewItem[] = data
    ? [
        ...data.objections.map((s) => ({
          key: `o-${s.id}`,
          kind: "Keberatan",
          tone: "error" as const,
          icon: <TriangleAlertIcon />,
          title: [
            `${s.subject}, ${firstName(s.student.name)}`,
            tutorShortName(s),
          ]
            .filter(Boolean)
            .join(" dan "),
          description: `${formatWeekdayDate(s.start)}, “${shortReason(s.record?.objection?.reason)}”`,
          to: `/pengelola/presensi/keberatan/${s.id}`,
        })),
        ...corrections.map((c) => ({
          key: `c-${c.id}`,
          kind: "Koreksi",
          tone: "info" as const,
          icon: <PencilLineIcon />,
          title: `${c.subject}, ${firstName(c.studentName)} dan ${c.tutorName
            .split(" ")
            .slice(0, 2)
            .join(" ")}`,
          description: `${c.start ? `${formatWeekdayDate(c.start)}, ` : ""}“${shortReason(c.reason)}”`,
          to: `/pengelola/koreksi-presensi/${c.id}`,
        })),
      ]
    : []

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
            "flex flex-col gap-ns-2xl transition-opacity",
            query.isPlaceholderData && "opacity-60"
          )}
        >
          <div className="lg:hidden">{periodPill}</div>

          <VerifikasiSummary data={data} />

          {(data.ready > 0 || review.length > 0) && (
            <div
              className={cn(
                "flex flex-col gap-ns-2xl",
                data.ready > 0 &&
                  review.length > 0 &&
                  "lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-ns-2xl"
              )}
            >
              {data.ready > 0 && (
                <DashboardSection title={`Siap diverifikasi: ${data.ready}`}>
                  <ExpandableList
                    key={monthKey(data.month)}
                    items={data.readyByTutor}
                    renderItem={(t) => (
                      <ListItem
                        key={t.tutor}
                        icon={<UserIcon />}
                        title={t.tutor}
                        description={`${t.count} presensi lengkap`}
                      />
                    )}
                  />
                </DashboardSection>
              )}

              {review.length > 0 && (
                <DashboardSection title={`Perlu ditinjau: ${review.length}`}>
                  <ExpandableList
                    key={monthKey(data.month)}
                    items={review}
                    renderItem={(item) => (
                      <ListItem
                        key={item.key}
                        icon={item.icon}
                        title={item.title}
                        description={item.description}
                        badge={<Badge tone={item.tone}>{item.kind}</Badge>}
                        chevron
                        render={<Link to={item.to} />}
                      />
                    )}
                  />
                </DashboardSection>
              )}
            </div>
          )}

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

type ReviewItem = {
  key: string
  kind: string
  tone: "error" | "info"
  icon: React.ReactNode
  title: string
  description: string
  to: string
}

function shortReason(reason?: string) {
  if (!reason) return "-"
  const first = reason.split(/[,.]/)[0].trim()
  return first.length > 40 ? `${first.slice(0, 38)}…` : first
}

export { VerifikasiPresensi }
