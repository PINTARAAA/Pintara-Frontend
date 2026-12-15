import { describe, expect, it } from "vitest"

import { isSameAddress } from "@/features/lokasi/lib/address-similarity"

const PICKED = "Jalan Trunojoyo, Bangkalan, Jawa Timur, 69116, Indonesia"

describe("isSameAddress", () => {
  it("menganggap alamat identik sebagai sama", () => {
    expect(isSameAddress(PICKED, PICKED)).toBe(true)
  })

  it("menoleransi tambahan kecil dan beda huruf besar", () => {
    expect(isSameAddress(`${PICKED} RT 3 RW 2`, PICKED)).toBe(true)
    expect(isSameAddress("jalan trunojoyo bangkalan", PICKED)).toBe(true)
  })

  it("menganggap alamat yang berganti total sebagai beda", () => {
    expect(isSameAddress("Jombang Mojokerto", PICKED)).toBe(false)
  })

  it("alamat kosong dianggap beda dari alamat berisi", () => {
    expect(isSameAddress("", PICKED)).toBe(false)
  })
})
