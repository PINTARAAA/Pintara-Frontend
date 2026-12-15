import { useQuery } from "@tanstack/react-query"
import { ChevronRightIcon } from "lucide-react"
import { Link } from "react-router"

import { DataState, Switch } from "@/components"
import {
  describeSetting,
  notificationSettingsQuery,
} from "@/features/pengaturan-notifikasi/api"
import { useToggleNotificationSetting } from "@/features/pengaturan-notifikasi/hooks"
import { cn } from "@/lib/styles"
import type { NotificationSetting } from "@/types/pengaturan-notifikasi"

function NotificationSettingsPanel({ className }: { className?: string }) {
  const query = useQuery(notificationSettingsQuery())

  if (query.isPending) {
    return <DataState state="loading" loadingLabel="Memuat pengaturan…" />
  }

  if (query.isError) {
    return (
      <DataState
        state="error"
        title="Pengaturan gagal dimuat"
        description="Periksa koneksi Anda, lalu coba lagi."
        action={{ label: "Coba lagi", onClick: () => query.refetch() }}
      />
    )
  }

  return (
    <div className={cn("flex flex-col gap-ns-2xl", className)}>
      <SettingGroup
        title="Notifikasi"
        description="Dikirim terjadwal oleh sistem. Ketuk untuk mengubah waktu dan template."
        items={query.data.filter((s) => s.group === "pengingat")}
      />
      <SettingGroup
        title="Notifikasi kejadian"
        description="Dikirim saat ada kejadian di sistem."
        items={query.data.filter((s) => s.group === "kejadian")}
      />
    </div>
  )
}

function SettingGroup({
  title,
  description,
  items,
}: {
  title: string
  description: string
  items: NotificationSetting[]
}) {
  return (
    <section className="flex flex-col gap-ns-m">
      <div className="flex flex-col gap-ns-2xs">
        <h3 className="text-body leading-normal font-bold text-grayscale-text-title">
          {title}
        </h3>
        <p className="text-caption leading-normal text-grayscale-text-caption">
          {description}
        </p>
      </div>
      <ul className="flex flex-col overflow-hidden rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default">
        {items.map((s) => (
          <SettingRow key={s.id} setting={s} />
        ))}
      </ul>
    </section>
  )
}

function SettingRow({ setting: s }: { setting: NotificationSetting }) {
  const to = `/pengelola/pengaturan-notifikasi/${s.id}`

  const toggle = useToggleNotificationSetting(s.id)

  return (
    <li className="relative flex items-center border-grayscale-border-disabled transition-colors not-last:border-b hover:bg-grayscale-surface-subtitle">
      <Link
        to={to}
        className="flex min-w-0 flex-1 flex-col gap-ns-2xs py-ns-m pr-ns-m pl-ns-l leading-normal outline-none focus-visible:ring-2 focus-visible:ring-primary-border-lighter focus-visible:ring-inset"
      >
        <span className="text-subtitle leading-normal font-bold text-grayscale-text-title">
          {s.title}
        </span>
        <span className="text-caption leading-normal text-grayscale-text-caption">
          {describeSetting(s)}
        </span>
      </Link>
      <Switch
        aria-label={`${s.title} ${s.enabled ? "aktif" : "nonaktif"}`}
        checked={s.enabled}
        onCheckedChange={(checked) => toggle.mutate(checked)}
        disabled={toggle.isPending}
      />
      <Link
        to={to}
        tabIndex={-1}
        aria-hidden="true"
        className="flex items-center self-stretch py-ns-m pr-ns-l pl-ns-m text-grayscale-text-title"
      >
        <ChevronRightIcon className="size-5" />
      </Link>
    </li>
  )
}

export { NotificationSettingsPanel }
