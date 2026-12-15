const tokens = (text: string) =>
  new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean)
  )

/**
 * Apakah alamat yang diketik masih sama dengan alamat hasil geocoding?
 * Tambahan kecil seperti "RT 3" atau koreksi satu kata tetap dianggap sama;
 * alamat yang berganti total tidak (kemiripan kata < 50%).
 */
export function isSameAddress(typed: string, picked: string): boolean {
  const a = tokens(typed)
  const b = tokens(picked)
  if (a.size === 0 || b.size === 0) return a.size === b.size
  let shared = 0
  for (const token of a) if (b.has(token)) shared += 1
  const smaller = Math.min(a.size, b.size)
  return shared / smaller >= 0.5
}
