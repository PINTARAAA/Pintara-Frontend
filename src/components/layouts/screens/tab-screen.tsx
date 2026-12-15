import * as React from "react"

import { PageHeader } from "@/components/ui/page-header"
import { TopAppBar } from "@/components/ui/top-app-bar"
import { cn } from "@/lib/styles"

function TabScreen({
  title,
  subtitle,
  action,
  subheader,
  desktopHeader = "bar",
  desktopHeaderActions,
  desktopTitle,
  className,
  children,
}: {
  title: React.ReactNode
  desktopTitle?: React.ReactNode
  subtitle?: React.ReactNode
  action?: React.ReactNode
  subheader?: React.ReactNode
  desktopHeader?: "bar" | "page"
  desktopHeaderActions?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  const page = desktopHeader === "page"

  return (
    <div
      className={cn(
        "flex flex-1 flex-col [--gutter-end:var(--spacing-ns-l)] [--gutter:var(--spacing-ns-l)] lg:[--gutter-end:var(--spacing-ns-4xl)] lg:[--gutter:var(--spacing-ns-4xl)]",
        page && "lg:bg-grayscale-surface-default"
      )}
    >
      <div className={cn("sticky top-0 z-10", page && "lg:static")}>
        {page && (
          <PageHeader
            className="hidden pt-ns-3xl pr-(--gutter-end) pl-(--gutter) lg:flex"
            title={desktopTitle ?? title}
            subtitle={subtitle}
            actions={desktopHeaderActions}
          />
        )}
        <TopAppBar
          title={title}
          subtitle={subtitle}
          action={action}
          className={cn(
            "pr-(--gutter-end) pl-(--gutter) lg:py-ns-l",
            page && "lg:hidden"
          )}
        />
        {subheader != null && (
          <div
            className={cn(
              "bg-grayscale-surface-default pt-ns-s pr-(--gutter-end) pl-(--gutter)",
              page && "lg:pt-ns-2xl"
            )}
          >
            {subheader}
          </div>
        )}
      </div>
      <main
        className={cn(
          "flex flex-1 flex-col gap-ns-2xl pt-ns-l pr-(--gutter-end) pb-ns-2xl pl-(--gutter) lg:pt-ns-2xl lg:pb-ns-3xl",
          page && "lg:pt-ns-3xl",
          className
        )}
      >
        {children}
      </main>
    </div>
  )
}

export { TabScreen }
