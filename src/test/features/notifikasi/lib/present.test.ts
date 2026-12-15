import { describe, expect, it } from "vitest"

import { formatWhen, presentBody } from "@/features/notifikasi/lib"

describe("presentBody", () => {
  it("membuang sapaan awal dan menaikkan huruf pertama", () => {
    expect(
      presentBody(
        "Halo Kak Budi Santoso, presensi les IPA pada Selasa, 15 Des belum diisi. Mohon segera."
      )
    ).toBe("Presensi les IPA pada Selasa, 15 Des belum diisi. Mohon segera")
  })

  it("mengganti pemisah titik tengah dengan koma", () => {
    expect(presentBody("IPA · Aisyah Putri")).toBe("IPA, Aisyah Putri")
  })

  it("membiarkan teks tanpa sapaan", () => {
    expect(presentBody("IPA, Aisyah Putri")).toBe("IPA, Aisyah Putri")
  })
})

describe("formatWhen", () => {
  const now = new Date(2026, 11, 15, 21, 0)

  it("memakai waktu relatif untuk notifikasi baru", () => {
    expect(formatWhen(new Date(2026, 11, 15, 19, 30), now)).toBe("1 jam lalu")
  })

  it("menyertakan jam untuk hari ini dan kemarin", () => {
    expect(formatWhen(new Date(2026, 11, 15, 9, 5), now)).toBe(
      "Hari ini, 09.05"
    )
    expect(formatWhen(new Date(2026, 11, 14, 17, 40), now)).toBe(
      "Kemarin, 17.40"
    )
  })

  it("memakai tanggal dan jam untuk yang lebih lama", () => {
    expect(formatWhen(new Date(2026, 11, 12, 17, 40), now)).toBe(
      "12 Des, 17.40"
    )
  })
})
