import * as React from "react"
import { Link } from "react-router"

import { Link as TextLink, List } from "@/components"
import { cn } from "@/lib/styles"

function DashboardSection({
  title,
  description,
  action,
  headerAction,
  className,
  headingClassName,
  descriptionClassName,
  children,
}: {
  title: React.ReactNode
  headingClassName?: string
  descriptionClassName?: string
  description?: React.ReactNode
  action?: { label: string; to: string }
  headerAction?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  const headingId = React.useId()
  return (
    <section
      aria-labelledby={headingId}
      className={cn("flex flex-col gap-ns-m", className)}
    >
      <div className="flex min-h-5 items-center justify-between gap-ns-s">
        <div className="flex flex-col gap-ns-2xs leading-normal">
          <h2
            id={headingId}
            className={cn(
              "text-body font-bold text-grayscale-text-title",
              headingClassName
            )}
          >
            {title}
          </h2>
          {description != null && (
            <p
              className={cn(
                "text-caption text-grayscale-text-caption",
                descriptionClassName
              )}
            >
              {description}
            </p>
          )}
        </div>
        {headerAction != null && (
          <div className="-my-1.5 shrink-0">{headerAction}</div>
        )}
        {action && (
          <TextLink
            size="sm"
            chevron
            className="-my-ns-s -mr-ns-2xs"
            render={<Link to={action.to} />}
          >
            {action.label}
          </TextLink>
        )}
      </div>
      {children}
    </section>
  )
}

function DashboardList({
  className,
  ...props
}: React.ComponentProps<typeof List>) {
  return (
    <List
      className={cn(
        "overflow-hidden rounded-(--comp-radius-md) border border-grayscale-border-default",
        className
      )}
      {...props}
    />
  )
}

export { DashboardSection, DashboardList }
