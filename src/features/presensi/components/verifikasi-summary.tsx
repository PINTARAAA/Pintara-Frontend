import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  StackedProgressBar,
} from "@/components"
import { CardSection } from "@/features/tagihan/components"
import type { FinalOverview } from "@/types/presensi"
import { cn } from "@/lib/styles"

function VerifikasiSummary({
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

  const incomplete = data.waiting + data.notCollected

  return (
    <Card
      size="compact"
      aria-label="Ringkasan presensi"
      className={cn("gap-ns-l", className)}
    >
      <CardHeader>
        <CardTitle>
          {data.final} dari {data.total} presensi final
        </CardTitle>
        <CardDescription className="text-caption text-grayscale-text-caption">
          {subtitle}
        </CardDescription>
      </CardHeader>
      <CardContent
        className={cn(
          "flex flex-col gap-ns-l max-lg:[&>*+*]:border-t max-lg:[&>*+*]:border-grayscale-border-default max-lg:[&>*+*]:pt-ns-l",
          incomplete > 0 &&
            "lg:grid lg:grid-cols-2 lg:gap-x-ns-3xl lg:[&>*+*]:border-l lg:[&>*+*]:border-grayscale-border-default lg:[&>*+*]:pl-ns-3xl"
        )}
      >
        <StackedProgressBar
          total={data.total}
          showLegend
          remainderLabel="Belum dikumpulkan"
          segments={(
            [
              { label: "Final", value: data.final, tone: "success" },
              {
                label: "Siap diverifikasi",
                value: data.ready,
                tone: "primary",
              },
              { label: "Menunggu wali", value: data.waiting, tone: "warning" },
              { label: "Keberatan", value: data.disputed, tone: "error" },
            ] as const
          ).filter((s) => s.label === "Final" || s.value > 0)}
          className="self-start"
        />

        {incomplete > 0 && (
          <CardSection
            title={`Belum lengkap: ${incomplete}`}
            description="Tidak bisa diverifikasi final dan tidak dihitung ke rekap honor."
          >
            <dl className="flex flex-col gap-ns-m">
              {data.waiting > 0 && (
                <IncompleteRow
                  label="Menunggu validasi wali"
                  note="Pengingat terkirim ke wali"
                  count={data.waiting}
                />
              )}
              {data.notCollected > 0 && (
                <IncompleteRow
                  label="Belum dikumpulkan tutor"
                  note="Pengingat otomatis aktif"
                  count={data.notCollected}
                />
              )}
            </dl>
          </CardSection>
        )}
      </CardContent>
    </Card>
  )
}

function IncompleteRow({
  label,
  note,
  count,
}: {
  label: string
  note: string
  count: number
}) {
  return (
    <div className="flex items-start justify-between gap-ns-m leading-normal">
      <div className="flex flex-col gap-ns-3xs">
        <dt className="text-subtitle font-bold text-grayscale-text-title">
          {label}
        </dt>
        <dd className="text-caption text-grayscale-text-caption">{note}</dd>
      </div>
      <dd className="text-subtitle font-bold text-grayscale-text-title">
        {count}
      </dd>
    </div>
  )
}

export { VerifikasiSummary }
