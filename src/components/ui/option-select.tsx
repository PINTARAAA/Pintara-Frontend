import * as React from "react"

import {
  SearchableSelect,
  type SearchableSelectProps,
} from "@/components/ui/combobox"
import { groupOptions, summarizeLabels } from "@/components/ui/dropdown-utils"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SelectSheet } from "@/components/ui/select-sheet"
import { DESKTOP_QUERY, useMediaQuery } from "@/hooks"

/*
 * Select dengan panel yang dipilih otomatis · Figma PINTARA → Components →
 * 02 · Form Controls → Select ("Pilih Type sesuai jumlah opsi").
 *
 * Desktop : ≤7 opsi → Dropdown Default · 8–15 berkategori (option.group) →
 *           Grouped · >15 opsi / data dinamis (searchable) → Searchable.
 * Mobile  : ≤7 opsi → popover Default · >7 opsi → Select sheet (ber-grup,
 *           search bila searchable).
 */
export type OptionSelectProps = SearchableSelectProps & {
  /* Judul Select sheet di mobile, mis. "Pilih kelas" */
  title: string
  /* Paksa mode cari; default: >15 opsi */
  searchable?: boolean
  /* Label tombol footer Select sheet (multi-select) */
  confirmLabel?: (count: number) => string
}

const LONG_LIST = 7
const SEARCH_THRESHOLD = 15

export function OptionSelect(props: OptionSelectProps) {
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const { options, title, confirmLabel, ...rest } = props
  const searchable = props.searchable ?? options.length > SEARCH_THRESHOLD

  if (!isDesktop && options.length > LONG_LIST) {
    return props.multiple ? (
      <SelectSheet
        {...(rest as Extract<SearchableSelectProps, { multiple: true }>)}
        multiple
        title={title}
        options={options}
        searchable={searchable}
        confirmLabel={confirmLabel}
      />
    ) : (
      <SelectSheet
        {...(rest as Extract<SearchableSelectProps, { multiple?: false }>)}
        title={title}
        options={options}
        searchable={searchable}
      />
    )
  }

  if (searchable) return <SearchableSelect {...(props as SearchableSelectProps)} />

  return <PopoverSelect {...props} />
}

/* Dropdown Default / Grouped di atas Base UI Select */
function PopoverSelect({ triggerRef, ...props }: OptionSelectProps) {
  const { options, placeholder = "Pilih", size = "default" } = props
  const labelOf = (value: string) =>
    options.find((o) => o.value === value)?.label ?? value
  const groups = groupOptions(options)

  const content = (
    <SelectContent size={size}>
      {groups.map((group) =>
        group.label ? (
          <SelectGroup key={group.label}>
            <SelectLabel>{group.label}</SelectLabel>
            {group.items.map((o) => (
              <SelectItem key={o.value} value={o.value} disabled={o.disabled}>
                {o.label}
              </SelectItem>
            ))}
          </SelectGroup>
        ) : (
          <React.Fragment key="">
            {group.items.map((o) => (
              <SelectItem key={o.value} value={o.value} disabled={o.disabled}>
                {o.label}
              </SelectItem>
            ))}
          </React.Fragment>
        )
      )}
    </SelectContent>
  )

  const trigger = (children: React.ReactNode) => (
    <SelectTrigger
      ref={triggerRef}
      id={props.id}
      size={size}
      disabled={props.disabled}
      className={props.className}
      onBlur={props.onBlur}
      aria-describedby={props["aria-describedby"]}
      aria-invalid={props["aria-invalid"]}
    >
      {children}
    </SelectTrigger>
  )

  if (props.multiple) {
    return (
      <Select
        multiple
        items={options}
        value={props.value}
        onValueChange={(v) => props.onValueChange(v as string[])}
      >
        {trigger(
          <SelectValue>
            {(value: string[]) =>
              value.length === 0 ? (
                <span className="text-grayscale-text-subtitle">{placeholder}</span>
              ) : (
                (props.renderValue?.(value) ?? summarizeLabels(value.map(labelOf)))
              )
            }
          </SelectValue>
        )}
        {content}
      </Select>
    )
  }

  return (
    <Select
      items={options}
      value={props.value}
      onValueChange={(v) => props.onValueChange((v as string | null) ?? null)}
    >
      {trigger(
        <SelectValue placeholder={placeholder}>
          {(value: string | null) =>
            value == null ? (
              <span className="text-grayscale-text-subtitle">{placeholder}</span>
            ) : (
              (props.renderValue?.(value) ?? labelOf(value))
            )
          }
        </SelectValue>
      )}
      {content}
    </Select>
  )
}
