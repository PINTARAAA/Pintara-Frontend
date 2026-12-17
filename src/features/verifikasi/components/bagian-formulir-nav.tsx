import { cn } from "@/lib/styles"

type Bagian = { id: string; label: string; invalid: boolean }

function BagianFormulirNav({
  items,
  className,
}: {
  items: Bagian[]
  className?: string
}) {
  const jump = (id: string) =>
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" })

  return (
    <nav aria-label="Bagian formulir" className={className}>
      <ul className="flex gap-ns-s overflow-x-auto">
        {items.map((item) => (
          <li key={item.id} className="shrink-0">
            <button
              type="button"
              onClick={() => jump(item.id)}
              className={cn(
                "inline-flex min-h-8 items-center gap-ns-xs rounded-full border px-ns-m text-caption leading-normal font-bold transition-colors",
                item.invalid
                  ? "border-grayscale-text-negative text-grayscale-text-negative"
                  : "border-grayscale-border-default text-grayscale-text-subtitle hover:border-primary-text-primary hover:text-primary-text-primary"
              )}
            >
              {item.label}
              {item.invalid && (
                <span className="sr-only">, ada isian salah</span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export { BagianFormulirNav }
export type { Bagian }
