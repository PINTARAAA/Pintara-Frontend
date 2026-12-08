import * as React from "react"
import { ArrowLeftIcon } from "lucide-react"

import { cn } from "@/lib/styles"

function TopAppBar({
  variant = "main",
  title,
  subtitle,
  onBack,
  backLabel = "Kembali",
  action,
  className,
  ...props
}: Omit<React.ComponentProps<"header">, "title"> & {
  variant?: "main" | "detail"
  title: React.ReactNode
  subtitle?: React.ReactNode
  onBack?: () => void
  backLabel?: string
  action?: React.ReactNode
}) {
  return (
    <header
      data-slot="top-app-bar"
      data-variant={variant}
      className={cn(
        "flex w-full items-center gap-ns-m border-b border-grayscale-border-disabled bg-grayscale-surface-default px-ns-l py-ns-m",
        className
      )}
      {...props}
    >
      {variant === "detail" && (
        <TopAppBarButton label={backLabel} onClick={onBack} variant="plain">
          <ArrowLeftIcon />
        </TopAppBarButton>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-ns-2xs">
        {variant === "main" && subtitle != null && (
          <p className="text-caption leading-normal text-grayscale-text-caption">
            {subtitle}
          </p>
        )}
        <h1
          className={cn(
            "truncate font-bold text-grayscale-text-title",
            variant === "main" ? "text-headline" : "text-body leading-normal"
          )}
        >
          {title}
        </h1>
      </div>
      {action}
    </header>
  )
}

function TopAppBarButton({
  label,
  dot,
  variant = "filled",
  className,
  children,
  ...props
}: React.ComponentProps<"button"> & {
  label: string
  dot?: boolean
  variant?: "filled" | "plain"
}) {
  return (
    <button
      type="button"
      aria-label={label}
      data-slot="top-app-bar-button"
      className={cn(
        "relative flex size-10 shrink-0 items-center justify-center rounded-full text-grayscale-text-body transition-colors outline-none hover:bg-grayscale-surface-disabled focus-visible:ring-2 focus-visible:ring-primary-border-lighter [&_svg]:size-6 [&_svg]:shrink-0",
        variant === "filled" && "bg-grayscale-surface-subtitle",
        className
      )}
      {...props}
    >
      {children}
      {dot && (
        <span
          aria-hidden="true"
          className="absolute top-2 right-2 size-2 rounded-full bg-error ring-2 ring-grayscale-surface-subtitle"
        />
      )}
    </button>
  )
}

export { TopAppBar, TopAppBarButton }
