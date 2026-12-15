import { describe, expect, it } from "vitest"

import { presentBody } from "@/features/notifikasi/lib"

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
