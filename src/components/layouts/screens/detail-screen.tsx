import * as React from "react"

import { PageHeader } from "@/components/ui/page-header"
import { TopAppBar } from "@/components/ui/top-app-bar"
import { useGoBack } from "@/hooks"
import { cn } from "@/lib/styles"

const WIDTHS = {
  default: "lg:[--content-max:48rem]",
  form: "lg:[--content-max:45rem]",
  medium: "lg:[--content-max:64rem]",
  wide: "lg:[--content-max:100%]",
  full: "lg:[--content-max:100%]",
}

function DetailScreen({
  title,
  onBack,
  backTo,
  backLabel = "Kembali",
  action,
  subheader,
  footer,
  surface = "muted",
  desktopHeader = "bar",
  desktopActions = "footer",
  desktopWidth = "default",
  desktopHeaderActions,
  desktopSubheader = "show",
  desktopTitle,
  desktopDescription,
  className,
  children,
}: {
  title: React.ReactNode
  onBack?: () => void
  backTo?: string
  backLabel?: string | null
  action?: React.ReactNode
  subheader?: React.ReactNode
  footer?: React.ReactNode
  surface?: "muted" | "default"
  desktopHeader?: "bar" | "page"
  desktopActions?: "footer" | "header" | "none"
  desktopWidth?: keyof typeof WIDTHS
  desktopHeaderActions?: React.ReactNode
  desktopSubheader?: "show" | "hidden"
  desktopTitle?: React.ReactNode
  desktopDescription?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  const goBack = useGoBack(backTo)
  const back = onBack ?? goBack
  const page = desktopHeader === "page"

  return (
    <div
      className={cn(
        "flex flex-1 flex-col [--gutter-end:var(--spacing-ns-l)] [--gutter:var(--spacing-ns-l)] lg:[--gutter-end:max(var(--spacing-ns-4xl),calc(100%-var(--content-max)-var(--spacing-ns-4xl)))] lg:[--gutter:var(--spacing-ns-4xl)]",
        WIDTHS[desktopWidth],
        surface === "default"
          ? "bg-grayscale-surface-default"
          : "bg-grayscale-surface-subtitle",
        page && "lg:bg-grayscale-surface-default"
      )}
    >
      <div className={cn("sticky top-0 z-10", page && "lg:static")}>
        {page && (
          <PageHeader
            className="hidden pt-ns-3xl pr-(--gutter-end) pl-(--gutter) lg:flex"
            title={desktopTitle ?? title}
            description={desktopDescription}
            back={
              backLabel === null
                ? undefined
                : { label: backLabel, onClick: back }
            }
            actions={
              action != null ||
              desktopHeaderActions != null ||
              (footer != null && desktopActions === "header") ? (
                <>
                  {desktopHeaderActions}
                  {action}
                  {desktopActions === "header" && footer}
                </>
              ) : null
            }
          />
        )}
        <TopAppBar
          variant="detail"
          title={title}
          onBack={back}
          action={action}
          className={cn(
            "pr-(--gutter-end) pl-(--gutter) lg:py-ns-l",
            page && "lg:hidden"
          )}
        />
        {subheader != null && (
          <div
            className={cn(
              "border-b border-grayscale-border-disabled bg-grayscale-surface-default py-ns-m pr-(--gutter-end) pl-(--gutter)",
              page && "lg:border-b-0 lg:pt-ns-2xl lg:pb-0",
              desktopSubheader === "hidden" && "lg:hidden"
            )}
          >
            {subheader}
          </div>
        )}
      </div>

      <main
        className={cn(
          "flex flex-1 flex-col gap-ns-l pt-ns-l pr-(--gutter-end) pb-ns-2xl pl-(--gutter) lg:flex-none lg:pt-ns-2xl",
          page && "lg:gap-ns-2xl",
          className
        )}
      >
        {children}
        {page && footer != null && desktopActions === "footer" && (
          <div className="hidden justify-end gap-ns-m border-t border-grayscale-border-default pt-ns-2xl lg:flex">
            {footer}
          </div>
        )}
      </main>

      {footer != null && (
        <div
          data-slot="action-bar"
          className={cn(
            "sticky bottom-0 z-10 flex gap-ns-m border-t border-grayscale-border-disabled bg-grayscale-surface-default pt-ns-m pr-(--gutter-end) pb-[max(var(--spacing-ns-l),env(safe-area-inset-bottom))] pl-(--gutter) *:flex-1",
            page
              ? "lg:hidden"
              : "lg:static lg:justify-end lg:border-t-0 lg:bg-transparent lg:pt-0 lg:pb-ns-3xl lg:*:flex-none"
          )}
        >
          {footer}
        </div>
      )}
    </div>
  )
}

export { DetailScreen }
