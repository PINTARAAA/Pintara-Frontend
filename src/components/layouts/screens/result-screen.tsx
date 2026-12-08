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
    <div className="bg-grayscale-surface-default flex flex-1 flex-col">
      {page && (
        <PageHeader
          className="px-ns-4xl pt-ns-3xl hidden lg:flex"
          title={pageTitle}
          back={pageBack}
        />
      )}
      <div
        className={cn(
          "flex flex-1 flex-col",
          page && "lg:pb-ns-4xl lg:justify-center"
        )}
      >
        <main
          className={cn(
            "gap-ns-2xl px-ns-2xl pt-ns-3xl pb-ns-2xl mx-auto flex w-full max-w-120 flex-1 flex-col items-center",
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
                className="text-grayscale-text-body size-11"
              />
            ) : status === "warning" ? (
              <TriangleAlertIcon
                aria-hidden="true"
                strokeWidth={2}
                className="text-grayscale-text-body size-11"
              />
            ) : status === "error" ? (
              <CircleXIcon
                aria-hidden="true"
                strokeWidth={2}
                className="text-grayscale-text-body size-11"
              />
            ) : (
              <CircleCheckIcon
                aria-hidden="true"
                strokeWidth={2}
                className="text-grayscale-text-body size-11"
              />
            )}
          </div>
          <div className="gap-ns-s flex flex-col text-center">
            <h1 className="text-h4 text-grayscale-text-title font-bold">
              {title}
            </h1>
            {highlight != null && (
              <p className="text-h3 text-grayscale-text-title font-bold">
                {highlight}
              </p>
            )}
            {description != null && (
              <p className="text-subtitle text-grayscale-text-body leading-normal">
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
                "border-grayscale-border-disabled bg-grayscale-surface-default px-ns-l pt-ns-m sticky bottom-0 z-10 border-t pb-[max(var(--spacing-ns-l),env(safe-area-inset-bottom))]",
                page &&
                  "lg:static lg:border-t-0 lg:bg-transparent lg:px-0 lg:pt-0 lg:pb-0"
              )}
            >
              <div
                className={cn(
                  "gap-ns-m mx-auto flex w-full max-w-120 *:flex-1",
                  page && "lg:justify-center lg:*:flex-none"
                )}
              >
                {footer}
              </div>
            </div>
          ) : (
            <div
              className={cn(
                "gap-ns-s px-ns-2xl pt-ns-l mx-auto flex w-full max-w-120 flex-col pb-[max(var(--spacing-ns-2xl),env(safe-area-inset-bottom))]",
                page &&
                  "lg:gap-ns-2xl lg:max-w-140 lg:flex-row-reverse lg:justify-center lg:px-0 lg:pt-0 lg:pb-0"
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
