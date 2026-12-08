import * as React from "react"
import { FileTextIcon, TriangleAlertIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/styles"

type DataStateProps = Omit<React.ComponentProps<"div">, "title"> & {
  state: "loading" | "empty" | "error"
  title?: React.ReactNode
  description?: React.ReactNode
  loadingLabel?: React.ReactNode
  icon?: React.ReactNode | null
  action?: { label: string; onClick: () => void }
  bare?: boolean
  rows?: number
}

const defaults = {
  empty: {
    title: "Belum ada data",
    description: "Data akan ditampilkan di sini setelah ditambahkan.",
    icon: <FileTextIcon />,
  },
  error: {
    title: "Data gagal dimuat",
    description: "Terjadi kendala saat mengambil data. Silakan coba lagi.",
    icon: <TriangleAlertIcon />,
  },
}

function SkeletonRow() {
  return (
    <div className="flex h-10 items-center gap-ns-l">
      <div className="flex min-w-0 flex-1 flex-col gap-ns-s">
        <Skeleton className="h-3 w-full max-w-40" />
        <Skeleton className="h-2 w-full max-w-24 bg-grayscale-surface-subtitle" />
      </div>
      <Skeleton className="h-3 w-25 shrink-0" />
      <Skeleton className="h-5 w-16 shrink-0" />
    </div>
  )
}

function DataState({
  state,
  title,
  description,
  loadingLabel = "Memuat data…",
  icon,
  action,
  bare,
  rows = 4,
  className,
  ...props
}: DataStateProps) {
  const frame = cn(
    "flex min-h-80 w-full flex-col",
    !bare &&
      "rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default",
    !bare && state !== "loading" && "lg:mx-auto lg:max-w-120",
    className
  )

  if (state === "loading") {
    return (
      <div
        data-slot="data-state"
        data-state="loading"
        role="status"
        aria-busy="true"
        className={cn(frame, "gap-ns-2xl p-ns-l")}
        {...props}
      >
        <div className="flex flex-col gap-ns-s">
          <Skeleton className="h-3 w-25" />
          <Skeleton className="h-2 w-36 bg-grayscale-surface-subtitle" />
        </div>
        <div className="flex flex-col gap-ns-m">
          {Array.from({ length: rows }, (_, i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
        {loadingLabel != null ? (
          <p className="mt-auto text-caption text-grayscale-text-caption">
            {loadingLabel}
          </p>
        ) : (
          <span className="sr-only">Memuat data</span>
        )}
      </div>
    )
  }

  const d = defaults[state]
  const shownIcon = icon === undefined ? d.icon : icon

  return (
    <div
      data-slot="data-state"
      data-state={state}
      role={state === "error" ? "alert" : undefined}
      className={cn(
        frame,
        "items-center justify-center gap-ns-l p-ns-2xl text-center"
      )}
      {...props}
    >
      {shownIcon && (
        <span
          aria-hidden="true"
          className={cn(
            "flex size-16 shrink-0 items-center justify-center rounded-full [&_svg]:size-7",
            state === "error"
              ? "bg-error-subtle text-error"
              : "bg-primary-surface-subtitle text-primary-surface-default"
          )}
        >
          {shownIcon}
        </span>
      )}
      <div className="flex flex-col gap-ns-s">
        <p className="text-body leading-normal font-bold text-grayscale-text-title">
          {title ?? d.title}
        </p>
        <p className="text-subtitle leading-normal text-grayscale-text-subtitle">
          {description ?? d.description}
        </p>
      </div>
      {action && <Button onClick={action.onClick}>{action.label}</Button>}
    </div>
  )
}

export { DataState }
