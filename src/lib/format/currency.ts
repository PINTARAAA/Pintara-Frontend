const full = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
})

const compact = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  notation: "compact",
  maximumFractionDigits: 1,
})

const stripSpace = (value: string) => value.replace(/^Rp\s+/, "Rp")

export function formatRupiah(amount: number) {
  return stripSpace(full.format(amount))
}

export function formatRupiahCompact(amount: number) {
  return stripSpace(compact.format(amount))
}
