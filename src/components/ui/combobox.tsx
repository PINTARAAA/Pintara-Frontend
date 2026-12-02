import * as React from "react"
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox"
import { CheckIcon, ChevronDownIcon } from "lucide-react"

import {
  DropdownEmpty,
  DropdownResultCount,
  DropdownSearch,
  HighlightMatch,
} from "@/components/ui/dropdown-parts"
import {
  filterOptions,
  selectChevronClass,
  selectTriggerClass,
  summarizeLabels,
  type DropdownOption,
} from "@/components/ui/dropdown-utils"
import { cn, type FieldSize } from "@/lib/styles"

/*
 * Select · Dropdown Type=Searchable / Empty · Figma PINTARA → Components →
 * 02 · Form Controls → Dropdown
 *
 * Untuk >15 opsi atau data dinamis (desktop). Trigger bergaya Select; panel
 * berisi kolom cari (auto-fokus), "n hasil dari N {noun}", huruf cocok
 * ditebalkan, dan .Dropdown empty bila tidak ada hasil. Keyboard ↑/↓, Enter,
 * Esc dari Base UI Combobox. Dukung single & multiple (multiple: panel tetap
 * terbuka saat memilih).
 *
 * Di mobile list panjang memakai Select sheet → pakai <OptionSelect>.
 */

type BaseProps = {
  options: DropdownOption[]
  placeholder?: string
  searchPlaceholder?: string
  /* Kata benda jumlah hasil, mis. "siswa" → "3 hasil dari 32 siswa" */
  countNoun?: string
  size?: FieldSize
  disabled?: boolean
  id?: string
  className?: string
  onBlur?: () => void
  /* Ref ke trigger (mis. field.ref react-hook-form untuk fokus saat error) */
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
}

export type SearchableSelectProps = SingleProps | MultipleProps

export function SearchableSelect({
  triggerRef,
  ...props
}: SearchableSelectProps) {
  const {
    options,
    placeholder = "Pilih",
    searchPlaceholder = "Cari…",
    countNoun,
    size = "default",
    disabled,
    id,
    className,
    onBlur,
  } = props
  const [query, setQuery] = React.useState("")
  const popupRef = React.useRef<HTMLDivElement>(null)
  const filtered = filterOptions(options, query)
  const labelOf = (value: string) =>
    options.find((o) => o.value === value)?.label ?? value

  const selected = props.multiple ? props.value : props.value ? [props.value] : []
  const display =
    selected.length === 0
      ? null
      : props.multiple
        ? (props.renderValue?.(props.value) ?? summarizeLabels(props.value.map(labelOf)))
        : (props.renderValue?.(props.value!) ?? labelOf(props.value!))

  const rootProps = props.multiple
    ? {
        multiple: true as const,
        value: props.value,
        onValueChange: (v: string[]) => props.onValueChange(v),
      }
    : {
        value: props.value,
        onValueChange: (v: string | null) => {
          props.onValueChange(v)
          setQuery("")
        },
      }

  return (
    <ComboboxPrimitive.Root<string, boolean>
      {...(rootProps as object)}
      items={filtered.map((o) => o.value)}
      filter={null}
      inputValue={query}
      onInputValueChange={(next, details) => {
        /* Multi-select: kata kunci tetap saat memilih (Figma: "ai" + 2 terpilih) */
        if (details.reason === "input-clear" && details.isItemPress) return
        setQuery(next)
      }}
      itemToStringLabel={labelOf}
      /* Desktop: kolom cari langsung fokus saat panel dibuka */
      onOpenChangeComplete={(open) => {
        if (open) popupRef.current?.querySelector("input")?.focus()
      }}
      onOpenChange={(open) => {
        if (!open) {
          setQuery("")
          onBlur?.()
        }
      }}
      disabled={disabled}
    >
      <ComboboxPrimitive.Trigger
        ref={triggerRef}
        id={id}
        data-slot="select-trigger"
        data-size={size}
        aria-describedby={props["aria-describedby"]}
        aria-invalid={props["aria-invalid"]}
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
          className={cn(
            "text-grayscale-text-body transition-transform group-data-popup-open/select-trigger:rotate-180",
            selectChevronClass[size]
          )}
        />
      </ComboboxPrimitive.Trigger>
      <ComboboxPrimitive.Portal>
        <ComboboxPrimitive.Positioner sideOffset={4} className="isolate z-50">
          <ComboboxPrimitive.Popup
            ref={popupRef}
            data-slot="select-content"
            className="flex max-h-(--available-height) w-(--anchor-width) min-w-36 origin-(--transform-origin) flex-col gap-ns-2xs overflow-hidden rounded-(--comp-radius-sm) border border-grayscale-border-default bg-grayscale-surface-default p-ns-2xs text-grayscale-text-body shadow-md duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
          >
            <DropdownSearch
              value={query}
              onValueChange={setQuery}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder.replace(/…$/, "")}
              inputRender={<ComboboxPrimitive.Input />}
            />
            {filtered.length === 0 ? (
              <DropdownEmpty query={query} />
            ) : (
              <>
                {query.trim() && (
                  <DropdownResultCount
                    shown={filtered.length}
                    total={options.length}
                    noun={countNoun}
                  />
                )}
                {/* ±6,5 item Medium (48 + 2) lalu scroll */}
                <ComboboxPrimitive.List className="flex max-h-81 flex-col gap-0.5 overflow-y-auto">
                  {(value: string) => {
                    const option = options.find((o) => o.value === value)
                    return (
                      <ComboboxPrimitive.Item
                        key={value}
                        value={value}
                        disabled={option?.disabled}
                        className="relative flex min-h-12 w-full cursor-default items-center gap-(--comp-gap-md) rounded-(--comp-radius-md) px-(--comp-px-md) py-(--comp-py-md) text-subtitle font-normal text-grayscale-text-body outline-hidden select-none not-data-[selected]:data-highlighted:bg-grayscale-surface-subtitle data-[selected]:bg-primary-surface-subtitle data-[selected]:text-primary-text-primary data-disabled:pointer-events-none data-disabled:bg-grayscale-surface-disabled [&_svg]:size-(--comp-icon-md) [&_svg]:shrink-0"
                      >
                        <span className="min-w-0 flex-1">
                          <HighlightMatch text={labelOf(value)} query={query} />
                        </span>
                        <ComboboxPrimitive.ItemIndicator className="flex text-primary-text-primary">
                          <CheckIcon aria-hidden="true" strokeWidth={2} />
                        </ComboboxPrimitive.ItemIndicator>
                      </ComboboxPrimitive.Item>
                    )
                  }}
                </ComboboxPrimitive.List>
              </>
            )}
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    </ComboboxPrimitive.Root>
  )
}
