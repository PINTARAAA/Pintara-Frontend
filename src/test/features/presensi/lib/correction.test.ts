import { describe, expect, it } from "vitest"

import type { AttendanceRecord } from "@/types/presensi"

import {
  correctionChanges,
  correctionDefaults,
} from "@/features/presensi/lib/correction"

const held: AttendanceRecord = {
  held: true,
  actualStart: "14.00",
  actualEnd: "15.30",
  topic: "Pecahan",
  notes: "Latihan",
  submittedAt: new Date(2026, 11, 1),
  validation: "belum_divalidasi",
}

const cancelled: AttendanceRecord = {
  held: false,
  cancelReason: "Siswa sakit",
  submittedAt: new Date(2026, 11, 1),
  validation: "belum_divalidasi",
}

describe("correctionChanges", () => {
  it("kosong bila isian sama dengan data tercatat", () => {
    expect(correctionChanges(held, correctionDefaults(held))).toEqual({})
  })

  it("mengabaikan spasi di awal dan akhir teks", () => {
    const values = { ...correctionDefaults(held), topic: " Pecahan " }
    expect(correctionChanges(held, values)).toEqual({})
  })

  it("mengirim jam dan teks yang berubah", () => {
    const values = {
      ...correctionDefaults(held),
      end: "16.00",
      notes: " Latihan soal ",
    }
    expect(correctionChanges(held, values)).toEqual({
      actualEnd: "16.00",
      notes: "Latihan soal",
    })
  })

  it("menandai siswa hadir saat sesi batal dikoreksi menjadi terlaksana", () => {
    const values = {
      ...correctionDefaults(cancelled),
      held: "ya" as const,
      start: "14.00",
      end: "15.30",
      topic: "Pecahan",
    }
    expect(correctionChanges(cancelled, values)).toEqual({
      held: true,
      actualStart: "14.00",
      actualEnd: "15.30",
      studentPresent: true,
      topic: "Pecahan",
    })
  })

  it("mengirim alasan baru saat sesi dikoreksi menjadi tidak terlaksana", () => {
    const values = {
      ...correctionDefaults(held),
      held: "tidak" as const,
      cancelReason: " Hujan deras ",
    }
    expect(correctionChanges(held, values)).toEqual({
      held: false,
      cancelReason: "Hujan deras",
    })
  })
})
