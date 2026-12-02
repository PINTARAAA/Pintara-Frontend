import * as React from "react"
import { CheckIcon, ChevronDownIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownEmpty,
  DropdownSearch,
  HighlightMatch,
  dropdownGroupLabelClass,
  dropdownItemClass,
} from "@/components/ui/dropdown-parts"
import {
  filterOptions,
  groupOptions,
  selectChevronClass,
  selectTriggerClass,
  summarizeLabels,
  type DropdownOption,
} from "@/components/ui/dropdown-utils"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet"
import { cn, type FieldSize } from "@/lib/styles"

/*
 * Select sheet · Figma PINTARA → Components → 02 · Form Controls → Select sheet
 *
 * Bottom sheet mobile untuk Select dengan list panjang (>7 opsi). Radius atas
 * 20, grabber 36×4, header (Headline 20 + tombol X 44), search opsional
 * (tidak auto-fokus agar keyboard tidak menutupi list), list ber-grup dengan
 * subjudul sticky, tinggi maks ±75% layar.
 * Single-select: tap item → terpilih & sheet menutup.
 * Multi-select: footer tombol Large "Pilih (n)"; pilihan baru diterapkan
 * saat tombol ditekan. Tutup dengan X atau tap scrim.
 */

type BaseProps = {
  /* Judul sheet, mis. "Pilih kelas" */
  title: string
  options: DropdownOption[]
  placeholder?: string
  searchable?: boolean
  searchPlaceholder?: string
  size?: FieldSize
  disabled?: boolean
  id?: string
  className?: string
  onBlur?: () => void
  triggerRef?: React.Ref<HTMLButtonElement>
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

type SingleProps = BaseProps & {
  multiple?: false
  value: string | null
  onValueChange: (value: string | null) => void
  renderValue?: (value: string) => React.ReactNode
}

type MultipleProps = BaseProps & {
  multiple: true
  value: string[]
  onValueChange: (value: string[]) => void
  renderValue?: (value: string[]) => React.ReactNode
  /* Label tombol footer, default "Pilih (n)" */
  confirmLabel?: (count: number) => string
}

export type SelectSheetProps = SingleProps | MultipleProps

export function SelectSheet({ triggerRef, ...props }: SelectSheetProps) {
  const {
    title,
    options,
    placeholder = "Pilih",
    searchable = false,
    searchPlaceholder = "Cari…",
    size = "default",
    disabled,
    id,
    className,
    onBlur,
  } = props
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [draft, setDraft] = React.useState<string[]>([])
  const closeRef = React.useRef<HTMLButtonElement>(null)
  const listId = React.useId()

  const labelOf = (value: string) =>
    options.find((o) => o.value === value)?.label ?? value
  const selected = props.multiple ? props.value : props.value ? [props.value] : []
  const display =
    selected.length === 0
      ? null
      : props.multiple
        ? (props.renderValue?.(props.value) ?? summarizeLabels(props.value.map(labelOf)))
        : (props.renderValue?.(props.value!) ?? labelOf(props.value!))

  const onOpenChange = (next: boolean) => {
    setOpen(next)
    if (next) {
      setQuery("")
      setDraft(selected)
    } else {
      onBlur?.()
    }
  }

  const current = props.multiple ? draft : selected
  const pick = (value: string) => {
    if (props.multiple) {
      setDraft((d) => (d.includes(value) ? d.filter((v) => v !== value) : [...d, value]))
    } else {
      props.onValueChange(value)
      onOpenChange(false)
    }
  }

  const filtered = filterOptions(options, query)
  const groups = groupOptions(filtered)

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <button
        ref={triggerRef}
        type="button"
        id={id}
        disabled={disabled}
        data-slot="select-trigger"
        data-size={size}
        data-popup-open={open ? "" : undefined}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-describedby={props["aria-describedby"]}
        aria-invalid={props["aria-invalid"]}
        onClick={() => onOpenChange(true)}
        className={cn(selectTriggerClass(size), "group/select-trigger", className)}
      >
        <span
          className={cn(
            "line-clamp-1 flex-1 text-left",
            display == null && "text-grayscale-text-subtitle"
          )}
        >
          {display ?? placeholder}
        </span>
        <ChevronDownIcon
          aria-hidden="true"
          className={cn("text-grayscale-text-body", selectChevronClass[size])}
        />
      </button>

      <SheetContent
        side="bottom"
        showCloseButton={false}
        initialFocus={closeRef}
        className={cn(
          "max-h-[75dvh] gap-0 rounded-t-[20px] border-t-0 shadow-[0_-8px_32px_0_rgba(5,20,64,0.16)]",
          /* Dengan search: tinggi tetap agar sheet tidak melompat saat difilter */
          searchable && "data-[side=bottom]:h-[75dvh]"
        )}
      >
        <div aria-hidden="true" className="flex shrink-0 justify-center pt-ns-s pb-ns-2xs">
          <span className="h-1 w-9 rounded-[2px] bg-neutral-600" />
        </div>
        <div className="flex shrink-0 items-center py-ns-2xs pr-ns-s pl-ns-l">
          <SheetTitle className="flex-1 text-headline font-bold text-grayscale-text-title">
            {title}
          </SheetTitle>
          <SheetClose
            ref={closeRef}
            aria-label="Tutup"
            className="flex size-11 items-center justify-center rounded-(--comp-radius-sm) text-grayscale-text-title outline-none focus-visible:ring-2 focus-visible:ring-primary-border-lighter"
          >
            <XIcon aria-hidden="true" className="size-5.5" strokeWidth={2} />
          </SheetClose>
        </div>

        {searchable && (
          <div className="shrink-0 px-ns-l pt-ns-2xs pb-ns-s">
            <DropdownSearch
              className="h-11"
              value={query}
              onValueChange={setQuery}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder.replace(/…$/, "")}
              aria-controls={listId}
            />
          </div>
        )}

        <div
          id={listId}
          role="listbox"
          aria-label={title}
          aria-multiselectable={props.multiple || undefined}
          className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-ns-m pb-ns-m"
        >
          {filtered.length === 0 ? (
            <DropdownEmpty query={query} />
          ) : (
            groups.map((group) => (
              <SheetGroup key={group.label} label={group.label}>
                {group.items.map((option) => {
                  const isSelected = current.includes(option.value)
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={option.disabled}
                      onClick={() => pick(option.value)}
                      className={dropdownItemClass}
                    >
                      <span className="min-w-0 flex-1">
                        <HighlightMatch text={option.label} query={query} />
                      </span>
                      {isSelected && (
                        <CheckIcon
                          aria-hidden="true"
                          strokeWidth={2}
                          className="text-primary-text-primary"
                        />
                      )}
                    </button>
                  )
                })}
              </SheetGroup>
            ))
          )}
        </div>

        {props.multiple && (
          <div className="shrink-0 border-t border-grayscale-border-disabled px-ns-l pt-ns-m pb-ns-2xl">
            <Button
              size="lg"
              className="w-full"
              onClick={() => {
                props.onValueChange(draft)
                onOpenChange(false)
              }}
            >
              {props.confirmLabel?.(draft.length) ??
                (draft.length > 0 ? `Pilih (${draft.length})` : "Pilih")}
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}

function SheetGroup({ label, children }: { label: string; children: React.ReactNode }) {
  const labelId = React.useId()
  if (!label) return <>{children}</>
  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-col gap-0.5">
      <div id={labelId} className={dropdownGroupLabelClass}>
        {label}
      </div>
      {children}
    </div>
  )
}
