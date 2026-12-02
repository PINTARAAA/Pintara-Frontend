"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { ClockIcon, InfoIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { FieldDescription, FieldError } from "@/components/ui/field"
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { DESKTOP_QUERY, useMediaQuery } from "@/hooks"
import { cn, fieldControlVariants, fieldHeight } from "@/lib/styles"

/*
 * Time picker · Figma PINTARA → Components → 03 · Date & Time → Time picker
 *
 * Kolom bisa DIKETIK (inputmode numeric): 4 angka → "HH.MM" (0905 → 09.05),
 * titik disisipkan otomatis, ↑/↓ mengubah segmen jam/menit di posisi kursor.
 * Validasi 00.00–23.59. Ikon jam membuka .Time panel:
 *   - Desktop: popover di bawah field. Pilih jam lalu menit → nilai terisi
 *     dan panel menutup.
 *   - Mobile : Time sheet (bottom sheet, judul = label field) + tombol
 *     "Simpan HH.MM".
 * Grid Jam mengikuti prop start/end (default 07–21), grid Menit step 5.
 * Nilai berformat "HH.MM" (mis. "09.30"), sesuai penulisan waktu Indonesia.
 */

const pad = (n: number) => String(n).padStart(2, "0")

function parseTime(value: string | null | undefined) {
  const match = value?.match(/^(\d{1,2})[.:](\d{2})$/)
  if (!match) return null
  const h = Number(match[1])
  const m = Number(match[2])
  return h <= 23 && m <= 59 ? { h, m } : null
}

/* Masker ketik: ambil maks. 4 angka, sisipkan titik setelah 2 angka */
function maskTime(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 4)
  return digits.length <= 2 ? digits : `${digits.slice(0, 2)}.${digits.slice(2)}`
}

const INVALID_MESSAGE = "Waktu tidak valid. Gunakan format 00.00–23.59."

function TimePicker({
  value: valueProp,
  defaultValue,
  onValueChange,
  start = "07.00",
  end = "21.00",
  step = 5,
  label,
  placeholder = "Ketik atau pilih waktu",
  helper = "Ketik 4 angka, mis. 0905 → 09.05",
  disabled,
  invalid,
  id,
  className,
}: {
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  /* Rentang grid Jam (jam dari `start` s.d. `end`) */
  start?: string
  end?: string
  /* Langkah grid Menit, default 5 */
  step?: number
  /* Judul Time sheet (mobile); default teks <label for={id}> */
  label?: string
  placeholder?: string
  /* Teks bantuan di bawah field; null untuk menyembunyikan */
  helper?: React.ReactNode
  disabled?: boolean
  invalid?: boolean
  id?: string
  className?: string
}) {
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? null)
  const value = valueProp !== undefined ? valueProp : uncontrolled
  const [text, setText] = React.useState(value ?? "")
  const [typedInvalid, setTypedInvalid] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const [title, setTitle] = React.useState(label ?? "Pilih waktu")
  const fieldRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const helperId = React.useId()

  /* Sinkronkan teks bila nilai berubah dari luar */
  const [lastValue, setLastValue] = React.useState(value)
  if (value !== lastValue) {
    setLastValue(value)
    setText(value ?? "")
    setTypedInvalid(false)
  }

  const commit = (next: string | null) => {
    setLastValue(next)
    setText(next ?? "")
    setTypedInvalid(false)
    if (valueProp === undefined) setUncontrolled(next)
    onValueChange?.(next)
  }

  const onChange = (raw: string) => {
    const masked = maskTime(raw)
    setText(masked)
    if (masked.length === 5) {
      const t = parseTime(masked)
      if (t) commit(masked)
      else setTypedInvalid(true)
    } else {
      setTypedInvalid(false)
    }
  }

  const onBlur = () => {
    if (text === "") {
      if (value) commit(null)
      return
    }
    if (text.length < 5 || !parseTime(text)) setTypedInvalid(true)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return
    e.preventDefault()
    const delta = e.key === "ArrowUp" ? 1 : -1
    const current = parseTime(text) ?? { h: parseTime(start)?.h ?? 7, m: 0 }
    const caret = e.currentTarget.selectionStart ?? 0
    const minuteSegment = caret > 2
    const next = minuteSegment
      ? { h: current.h, m: (current.m + delta + 60) % 60 }
      : { h: (current.h + delta + 24) % 24, m: current.m }
    commit(`${pad(next.h)}.${pad(next.m)}`)
    requestAnimationFrame(() => {
      const pos = minuteSegment ? [3, 5] : [0, 2]
      inputRef.current?.setSelectionRange(pos[0], pos[1])
    })
  }

  const openPanel = (next: boolean) => {
    if (next && !label && id) {
      const text = document.querySelector(`label[for="${id}"]`)?.textContent
      setTitle(text?.replace(/\*$/, "").trim() || "Pilih waktu")
    }
    setOpen(next)
  }

  const isInvalid = invalid || typedInvalid
  const describedBy = typedInvalid ? `${helperId}-error` : helper != null && !invalid ? helperId : undefined

  const field = (
    <div
      ref={fieldRef}
      data-slot="time-picker"
      data-disabled={disabled || undefined}
      className={cn(
        fieldControlVariants(),
        fieldHeight.default,
        "flex items-center gap-(--comp-gap-md) pr-ns-s focus-within:border-primary-border-default focus-within:ring-1 focus-within:ring-primary-border-default focus-within:ring-inset has-aria-invalid:border-error has-aria-invalid:focus-within:ring-error data-disabled:pointer-events-none data-disabled:border-grayscale-border-disabled data-disabled:bg-grayscale-surface-disabled",
        open && "border-primary-border-default ring-1 ring-primary-border-default ring-inset",
        className
      )}
    >
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={5}
        placeholder={placeholder}
        disabled={disabled}
        value={text}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
        className="h-full min-w-0 flex-1 bg-transparent text-subtitle text-grayscale-text-body outline-none placeholder:text-grayscale-text-subtitle disabled:text-grayscale-text-disabled"
      />
      {isDesktop ? (
        <PopoverPrimitive.Trigger
          disabled={disabled}
          aria-label="Pilih dari daftar waktu"
          className={clockButtonClass}
        >
          <ClockIcon aria-hidden="true" />
        </PopoverPrimitive.Trigger>
      ) : (
        <button
          type="button"
          disabled={disabled}
          aria-label="Pilih dari daftar waktu"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => openPanel(true)}
          className={clockButtonClass}
        >
          <ClockIcon aria-hidden="true" />
        </button>
      )}
    </div>
  )

  const messages = (
    <>
      {typedInvalid ? (
        <FieldError id={`${helperId}-error`}>{INVALID_MESSAGE}</FieldError>
      ) : (
        helper != null && !invalid && <FieldDescription id={helperId}>{helper}</FieldDescription>
      )}
    </>
  )

  if (isDesktop) {
    return (
      <div className="flex w-full flex-col gap-ns-s">
        <PopoverPrimitive.Root open={open} onOpenChange={openPanel}>
          {field}
          <PopoverPrimitive.Portal>
            <PopoverPrimitive.Positioner anchor={fieldRef} sideOffset={4} align="start" className="isolate z-50">
              <PopoverPrimitive.Popup
                data-slot="popover-content"
                className="w-[clamp(280px,var(--anchor-width),400px)] origin-(--transform-origin) rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-m shadow-[0_8px_12px_rgba(13,38,102,0.12)] outline-hidden duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
              >
                <TimePanel
                  value={value}
                  start={start}
                  end={end}
                  step={step}
                  onPick={(next) => {
                    commit(next)
                    setOpen(false)
                  }}
                />
              </PopoverPrimitive.Popup>
            </PopoverPrimitive.Positioner>
          </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>
        {messages}
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-ns-s">
      {field}
      {messages}
      <TimeSheet
        open={open}
        onOpenChange={openPanel}
        title={title}
        value={value}
        start={start}
        end={end}
        step={step}
        onSave={(next) => {
          commit(next)
          setOpen(false)
        }}
      />
    </div>
  )
}

const clockButtonClass =
  "flex size-8 shrink-0 items-center justify-center rounded-(--comp-radius-sm) text-grayscale-text-body outline-none hover:bg-grayscale-surface-subtitle focus-visible:ring-2 focus-visible:ring-primary-border-lighter disabled:text-grayscale-text-disabled [&_svg]:size-(--comp-icon-md)"

/* ---------- .Time panel ---------- */

function hourRange(start: string, end: string) {
  const from = parseTime(start)?.h ?? 7
  const to = parseTime(end)?.h ?? 21
  return Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i)
}

function TimePanel({
  value,
  start,
  end,
  step,
  onPick,
  draft,
  onDraftChange,
  showHeader = true,
}: {
  value: string | null
  start: string
  end: string
  step: number
  /* Desktop: dipanggil saat jam & menit lengkap */
  onPick?: (value: string) => void
  /* Mobile: pilihan sementara sebelum "Simpan" */
  draft?: { h: number | null; m: number | null }
  onDraftChange?: (draft: { h: number | null; m: number | null }) => void
  showHeader?: boolean
}) {
  const current = parseTime(value)
  const [localHour, setLocalHour] = React.useState<number | null>(current?.h ?? null)
  const hour = draft ? draft.h : localHour
  const minute = draft ? draft.m : (current?.m ?? null)
  const hours = hourRange(start, end)
  const minutes = Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step)

  const pickHour = (h: number) => {
    if (onDraftChange) onDraftChange({ h, m: draft?.m ?? null })
    else setLocalHour(h)
  }
  const pickMinute = (m: number) => {
    if (hour == null) return
    if (onDraftChange) onDraftChange({ h: hour, m })
    else onPick?.(`${pad(hour)}.${pad(m)}`)
  }

  return (
    <div data-slot="time-panel" className="flex flex-col gap-ns-m leading-normal">
      {showHeader && (
        <div className="flex items-center justify-between">
          <p className="text-subtitle font-bold text-grayscale-text-title">Pilih waktu</p>
          <p className="text-caption text-grayscale-text-subtitle">WIB · 24 jam</p>
        </div>
      )}
      <ChipGroup label="Jam" columns={5}>
        {hours.map((h) => (
          <TimeChip key={h} selected={hour === h} onClick={() => pickHour(h)}>
            {pad(h)}
          </TimeChip>
        ))}
      </ChipGroup>
      <ChipGroup label="Menit" columns={6}>
        {minutes.map((m) => (
          <TimeChip
            key={m}
            selected={hour != null && minute === m}
            disabled={hour == null}
            onClick={() => pickMinute(m)}
          >
            {pad(m)}
          </TimeChip>
        ))}
      </ChipGroup>
      <p className="flex gap-ns-s rounded-(--comp-radius-sm) bg-primary-surface-subtitle px-ns-m py-2.5 text-caption text-grayscale-text-body">
        <InfoIcon aria-hidden="true" className="size-4 shrink-0" />
        Menit lain? Ketik di kolom, mis. 0907 → 09.07.
      </p>
    </div>
  )
}

function ChipGroup({
  label,
  columns,
  children,
}: {
  label: string
  columns: 5 | 6
  children: React.ReactNode
}) {
  const labelId = React.useId()
  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-col gap-ns-s">
      <p id={labelId} className="text-caption font-bold text-grayscale-text-subtitle">
        {label}
      </p>
      <div className={cn("grid gap-ns-2xs", columns === 5 ? "grid-cols-5" : "grid-cols-6")}>
        {children}
      </div>
    </div>
  )
}

/* .Time chip · tinggi 40, radius 8, teks Body 16 */
function TimeChip({
  selected,
  ...props
}: React.ComponentProps<"button"> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className="flex h-10 min-w-0 items-center justify-center rounded-(--comp-radius-sm) bg-grayscale-surface-subtitle text-body text-grayscale-text-body outline-none hover:bg-grayscale-surface-disabled hover:text-grayscale-text-title focus-visible:ring-2 focus-visible:ring-primary-border-lighter aria-pressed:bg-primary-surface-default aria-pressed:font-bold aria-pressed:text-primary-text-label disabled:pointer-events-none disabled:bg-grayscale-surface-disabled disabled:text-grayscale-text-disabled"
      {...props}
    />
  )
}

/* ---------- Time sheet (mobile) ---------- */

function TimeSheet({
  open,
  onOpenChange,
  title,
  value,
  start,
  end,
  step,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  value: string | null
  start: string
  end: string
  step: number
  onSave: (value: string) => void
}) {
  const current = parseTime(value)
  const [draft, setDraft] = React.useState<{ h: number | null; m: number | null }>({
    h: current?.h ?? null,
    m: current?.m ?? null,
  })
  const closeRef = React.useRef<HTMLButtonElement>(null)
  const complete = draft.h != null && draft.m != null
  const label = complete ? `${pad(draft.h!)}.${pad(draft.m!)}` : null

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft({ h: current?.h ?? null, m: current?.m ?? null })
        onOpenChange(next)
      }}
    >
      <SheetContent
        side="bottom"
        showCloseButton={false}
        initialFocus={closeRef}
        className="max-h-[85dvh] gap-0 rounded-t-[20px] border-t-0 shadow-[0_-8px_32px_0_rgba(5,20,64,0.16)]"
      >
        <div aria-hidden="true" className="flex shrink-0 justify-center pt-ns-s pb-ns-2xs">
          <span className="h-1 w-9 rounded-[2px] bg-neutral-600" />
        </div>
        <div className="flex shrink-0 items-center pr-ns-s pl-ns-l">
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
        <div className="min-h-0 overflow-y-auto px-ns-2xs pb-ns-2xs">
          <div className="p-ns-m">
            <TimePanel
              value={value}
              start={start}
              end={end}
              step={step}
              draft={draft}
              onDraftChange={setDraft}
              showHeader={false}
            />
          </div>
        </div>
        <div className="shrink-0 border-t border-grayscale-border-disabled px-ns-l pt-ns-m pb-ns-2xl">
          <Button
            size="lg"
            className="w-full"
            disabled={!complete}
            onClick={() => label && onSave(label)}
          >
            {label ? `Simpan ${label}` : "Simpan"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export { TimePicker }
