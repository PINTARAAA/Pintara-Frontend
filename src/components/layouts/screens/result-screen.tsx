import * as React from "react"
import {
  CircleCheckIcon,
  CircleXIcon,
  Clock3Icon,
  TriangleAlertIcon,
} from "lucide-react"

import { PageHeader } from "@/components/ui/page-header"
import { cn } from "@/lib/styles"

function ResultScreen({
  title,
  highlight,
  description,
  status = "success",
  align = "center",
  footer,
  footerVariant = "plain",
  pageTitle,
  pageBack,
  pageWidth = "default",
  children,
}: {
  title: React.ReactNode
  highlight?: React.ReactNode
  description?: React.ReactNode
  status?: "success" | "error" | "warning" | "pending"
  align?: "center" | "top"
  footer?: React.ReactNode
  footerVariant?: "plain" | "bar"
  pageTitle?: React.ReactNode
  pageBack?: { label: string; onClick: () => void }
  pageWidth?: "default" | "wide"
  children?: React.ReactNode
}) {
  const page = pageTitle != null

  return (
    <div className="flex flex-1 flex-col bg-grayscale-surface-default">
      {page && (
        <PageHeader
          className="hidden px-ns-4xl pt-ns-3xl lg:flex"
          title={pageTitle}
          back={pageBack}
        />
      )}
      <div
        className={cn(
          "flex flex-1 flex-col",
          page && "lg:justify-center lg:pb-ns-4xl"
        )}
      >
        <main
          className={cn(
            "mx-auto flex w-full max-w-120 flex-1 flex-col items-center gap-ns-2xl px-ns-2xl pt-ns-3xl pb-ns-2xl",
            align === "center" && "justify-center",
            page && "lg:max-w-140 lg:flex-none lg:px-0 lg:pt-0",
            page && pageWidth === "wide" && "lg:max-w-190"
          )}
        >
          <div
            className={cn(
              "flex size-22 shrink-0 items-center justify-center rounded-full",
              status === "error"
                ? "bg-error-subtle"
                : status === "warning" || status === "pending"
                  ? "bg-warning-subtle"
                  : "bg-success-subtle"
            )}
          >
            {status === "pending" ? (
              <Clock3Icon
                aria-hidden="true"
                strokeWidth={2}
                className="size-11 text-grayscale-text-body"
              />
            ) : status === "warning" ? (
              <TriangleAlertIcon
                aria-hidden="true"
                strokeWidth={2}
                className="size-11 text-grayscale-text-body"
              />
            ) : status === "error" ? (
              <CircleXIcon
                aria-hidden="true"
                strokeWidth={2}
                className="size-11 text-grayscale-text-body"
              />
            ) : (
              <CircleCheckIcon
                aria-hidden="true"
                strokeWidth={2}
                className="size-11 text-grayscale-text-body"
              />
            )}
          </div>
          <div className="flex flex-col gap-ns-s text-center">
            <h1 className="text-h4 font-bold text-grayscale-text-title">
              {title}
            </h1>
            {highlight != null && (
              <p className="text-h3 font-bold text-grayscale-text-title">
                {highlight}
              </p>
            )}
            {description != null && (
              <p className="text-subtitle leading-normal text-grayscale-text-body">
                {description}
              </p>
            )}
          </div>
          {children}
        </main>

        {footer != null &&
          (footerVariant === "bar" ? (
            <div
              data-slot="action-bar"
              className={cn(
                "sticky bottom-0 z-10 border-t border-grayscale-border-disabled bg-grayscale-surface-default px-ns-l pt-ns-m pb-[max(var(--spacing-ns-l),env(safe-area-inset-bottom))]",
                page &&
                  "lg:static lg:border-t-0 lg:bg-transparent lg:px-0 lg:pt-0 lg:pb-0"
              )}
            >
              <div
                className={cn(
                  "mx-auto flex w-full max-w-120 gap-ns-m *:flex-1",
                  page && "lg:justify-center lg:*:flex-none"
                )}
              >
                {footer}
              </div>
            </div>
          ) : (
            <div
              className={cn(
                "mx-auto flex w-full max-w-120 flex-col gap-ns-s px-ns-2xl pt-ns-l pb-[max(var(--spacing-ns-2xl),env(safe-area-inset-bottom))]",
                page &&
                  "lg:max-w-140 lg:flex-row-reverse lg:justify-center lg:gap-ns-2xl lg:px-0 lg:pt-0 lg:pb-0"
              )}
            >
              {footer}
            </div>
          ))}
      </div>
    </div>
  )
}

const RESULT_BUTTON_DESKTOP =
  "lg:min-h-12 lg:rounded-(--comp-radius-md) lg:px-(--comp-px-md) lg:py-(--comp-py-md) lg:text-subtitle"

export { ResultScreen, RESULT_BUTTON_DESKTOP }
