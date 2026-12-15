import * as React from "react"

import { cn } from "@/lib/styles"

function EmptyNote({
  icon,
  title,
  description,
  variant = "card",
  className,
}: {
  icon: React.ReactNode
  title: string
  description: string
  variant?: "card" | "plain"
  className?: string
}) {
  const card = variant === "card"
  return (
    <div
      className={cn(
        "flex items-center",
        card
          ? "gap-ns-m rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default px-ns-l py-ns-m"
          : "gap-ns-l border-t border-grayscale-border-default py-ns-l",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-surface-subtitle text-primary-surface-default [&_svg]:size-5"
      >
        {icon}
      </span>
      <div
        className={cn(
          "flex flex-col leading-normal",
          card ? "gap-ns-2xs" : "gap-ns-s"
        )}
      >
        <p
          className={cn(
            "leading-normal font-bold text-grayscale-text-title",
            card ? "text-subtitle" : "text-body"
          )}
        >
          {title}
        </p>
        <p
          className={cn(
            "leading-normal",
            card
              ? "text-caption text-grayscale-text-caption"
              : "text-subtitle text-grayscale-text-subtitle"
          )}
        >
          {description}
        </p>
      </div>
    </div>
  )
}

export { EmptyNote }
