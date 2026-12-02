import type * as React from "react"
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion"
import { CircleCheckIcon, ChevronDownIcon } from "lucide-react"

import { cn } from "@/lib/styles"

/*
 * Komponen landing page · Figma PINTARA → Components → 07 · Landing
 *
 * FeatureCard : ikon dalam tile 48 (Primary/Surface/subtitle), judul
 *               Headline/Bold, deskripsi Body subtitle. Desktop grid 3
 *               kolom, mobile 1 kolom lebar penuh.
 * Step        : nomor dalam lingkaran 48 (Primary), judul, deskripsi.
 * CheckItem   : ikon CheckCircle 20 (Primary) + label Body.
 * FaqList     : accordion; item terbuka = border Primary + jawaban.
 * SectionHeader: eyebrow (huruf kapital, Primary) + judul + deskripsi.
 */

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <article className="flex flex-col gap-ns-l rounded-2xl border border-grayscale-border-default bg-grayscale-surface-default p-ns-xl lg:p-ns-2xl">
      <span className="flex size-12 items-center justify-center rounded-(--comp-radius-md) bg-primary-surface-subtitle text-primary-text-link [&_svg]:size-6">
        {icon}
      </span>
      <div className="flex flex-col gap-ns-s">
        <h3 className="text-headline font-bold text-grayscale-text-title">{title}</h3>
        <p className="text-body leading-normal text-grayscale-text-subtitle">{description}</p>
      </div>
    </article>
  )
}

function Step({
  number,
  title,
  description,
}: {
  number: number
  title: string
  description: string
}) {
  return (
    <li className="flex flex-col gap-ns-l">
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-full bg-primary-surface-default text-headline font-bold text-primary-text-label"
      >
        {number}
      </span>
      <h3 className="text-headline font-bold text-grayscale-text-title">
        <span className="sr-only">Langkah {number}: </span>
        {title}
      </h3>
      <p className="text-body leading-normal text-grayscale-text-subtitle">{description}</p>
    </li>
  )
}

function CheckItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <li className={cn("flex items-start gap-ns-m text-body leading-normal text-grayscale-text-body", className)}>
      <CircleCheckIcon aria-hidden="true" className="mt-px size-5 shrink-0 text-primary-text-link" strokeWidth={2} />
      <span className="min-w-0 flex-1">{children}</span>
    </li>
  )
}

function FaqList({
  items,
  defaultOpen,
}: {
  items: { question: string; answer: string }[]
  /* Indeks item yang terbuka di awal (Figma: item pertama) */
  defaultOpen?: number
}) {
  return (
    <AccordionPrimitive.Root
      defaultValue={defaultOpen != null ? [defaultOpen] : []}
      className="flex w-full flex-col gap-ns-m"
    >
      {items.map((item, index) => (
        <AccordionPrimitive.Item
          key={item.question}
          value={index}
          className="rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default transition-colors data-open:border-primary-border-default"
        >
          <AccordionPrimitive.Header>
            <AccordionPrimitive.Trigger className="group/faq flex w-full items-center gap-ns-l rounded-(--comp-radius-md) px-ns-2xl py-ns-xl text-left text-body leading-normal font-bold text-grayscale-text-title outline-none focus-visible:ring-2 focus-visible:ring-primary-border-lighter">
              <span className="min-w-0 flex-1">{item.question}</span>
              <ChevronDownIcon
                aria-hidden="true"
                className="size-6 shrink-0 text-grayscale-text-body transition-transform group-data-panel-open/faq:rotate-180 group-data-panel-open/faq:text-primary-text-link"
              />
            </AccordionPrimitive.Trigger>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0">
            <p className="-mt-ns-s px-ns-2xl pb-ns-xl text-body leading-normal text-grayscale-text-subtitle">
              {item.answer}
            </p>
          </AccordionPrimitive.Panel>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  )
}

/*
 * Header seksi. Mobile: rata kiri, eyebrow 11, judul H4 25/30, deskripsi 15.
 * Desktop: rata tengah 880px, eyebrow 13, judul H2 39/46,8, deskripsi 18.
 */
function SectionHeader({
  eyebrow,
  title,
  description,
  className,
}: {
  eyebrow: string
  title: React.ReactNode
  description?: React.ReactNode
  className?: string
}) {
  return (
    <header className={cn("flex flex-col gap-ns-s lg:mx-auto lg:max-w-220 lg:items-center lg:gap-ns-l lg:text-center", className)}>
      <p className="text-caption leading-normal font-bold tracking-[0.08em] text-primary-text-link uppercase lg:text-subtitle">
        {eyebrow}
      </p>
      <h2 className="text-h4 font-bold text-grayscale-text-title lg:text-h2">{title}</h2>
      {description != null && (
        <p className="text-[15px] leading-normal text-grayscale-text-subtitle lg:text-lg lg:leading-normal">
          {description}
        </p>
      )}
    </header>
  )
}

export { CheckItem, FaqList, FeatureCard, SectionHeader, Step }
