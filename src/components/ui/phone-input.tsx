import * as React from "react"

import { Input } from "@/components/ui/input"
import { formatPhoneInput } from "@/lib/format"

function PhoneInput({
  onChange,
  placeholder = "Contoh: 0812-3456-7890",
  ...props
}: React.ComponentProps<typeof Input>) {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target
    const raw = input.value
    const formatted = formatPhoneInput(raw)

    if (formatted !== raw) {
      const caret = input.selectionStart ?? raw.length
      const digitsBefore = raw.slice(0, caret).replace(/\D/g, "").length
      const shift =
        formatted.replace(/\D/g, "").length - raw.replace(/\D/g, "").length

      input.value = formatted

      let position = formatted.length
      let seen = 0
      const target = Math.max(0, digitsBefore + Math.max(0, shift))
      for (let i = 0; i < formatted.length; i++) {
        if (seen === target) {
          position = i
          break
        }
        if (/\d/.test(formatted[i])) seen++
      }
      input.setSelectionRange(position, position)
    }

    onChange?.(event)
  }

  return (
    <Input
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      placeholder={placeholder}
      onChange={handleChange}
      {...props}
    />
  )
}

export { PhoneInput }
