import { describe, expect, it } from "vitest"

import { validateAttendanceSession } from "@/features/presensi/schemas/attendance-schema"

const held = {
  held: "ya" as const,
  start: "14.00",
  end: "15.30",
  topic: "Pecahan",
  cancelReason: "",
}

describe("validateAttendanceSession", () => {
  it("lolos untuk sesi terlaksana yang lengkap", () => {
    expect(validateAttendanceSession(held)).toEqual({})
  })

  it("meminta jam mulai dan selesai", () => {
    expect(validateAttendanceSession({ ...held, end: "" })).toEqual({
      time: "Pilih jam mulai dan selesai.",
    })
  })

  it("menolak jam selesai yang tidak setelah jam mulai", () => {
    expect(validateAttendanceSession({ ...held, end: "14.00" })).toEqual({
      time: "Jam selesai harus setelah jam mulai.",
    })
  })

  it("menganggap materi berisi spasi saja sebagai kosong", () => {
    expect(validateAttendanceSession({ ...held, topic: "   " })).toEqual({
      topic: "Materi pembelajaran wajib diisi.",
    })
  })

  it("hanya meminta alasan saat sesi tidak terlaksana", () => {
    expect(
      validateAttendanceSession({
        held: "tidak",
        start: "",
        end: "",
        topic: "",
        cancelReason: " ",
      })
    ).toEqual({ cancelReason: "Alasan tidak terlaksana wajib diisi." })
  })
})
