// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react"
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest"

import { ApiError } from "@/lib/api"
import { renderRoute, stubBrowserApis } from "@/test/utils/render-route"
import type { AttendanceRecord, TutorSession } from "@/types/presensi"

import { AjukanKoreksi } from "@/features/presensi/screens/ajukan-koreksi"

const mocks = vi.hoisted(() => ({
  session: null as unknown as TutorSession,
  submit: vi.fn(),
}))

vi.mock("@/features/presensi/api", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/features/presensi/api")>()
  const { queryOptions } = await import("@tanstack/react-query")
  return {
    ...actual,
    tutorSessionQuery: (id: string) =>
      queryOptions({
        queryKey: ["presensi", "sesi", id],
        queryFn: async () => mocks.session,
      }),
    submitCorrection: mocks.submit,
  }
})

const HELD: AttendanceRecord = {
  held: true,
  actualStart: "14.00",
  actualEnd: "15.30",
  studentPresent: true,
  topic: "Pecahan",
  notes: "Latihan",
  submittedAt: new Date(2026, 11, 1),
  validation: "belum_divalidasi",
}

function makeSession(record: AttendanceRecord): TutorSession {
  return {
    id: "s1",
    subject: "Matematika",
    student: {
      name: "Budi Santoso",
      parentName: "Ibu Sari",
      parentSalutation: "Ibu",
    },
    start: new Date(2026, 11, 1, 14, 0),
    end: new Date(2026, 11, 1, 15, 30),
    record,
  }
}

const renderScreen = () =>
  renderRoute(<AjukanKoreksi />, {
    path: "/tutor/presensi/status/:sessionId/koreksi",
    url: "/tutor/presensi/status/s1/koreksi",
    otherRoutes: {
      "/tutor/presensi/status/:sessionId": "Halaman detail presensi",
    },
  })

const sendButton = () =>
  screen.getAllByRole("button", { name: "Kirim Pengajuan" })[0]
const ready = () => screen.findAllByRole("button", { name: "Kirim Pengajuan" })
const type = (label: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })

beforeAll(stubBrowserApis)

beforeEach(() => {
  mocks.session = makeSession(HELD)
  mocks.submit.mockReset()
})

afterEach(cleanup)

describe("AjukanKoreksi: formulir koreksi presensi", () => {
  it("menolak pengajuan tanpa perubahan dan tanpa alasan koreksi", async () => {
    renderScreen()
    await ready()
    fireEvent.click(sendButton())

    expect(screen.getByText("Belum ada perubahan")).toBeTruthy()
    expect(
      screen.getByText("Tuliskan alasan koreksi untuk Pengelola LBB.")
    ).toBeTruthy()
    expect(mocks.submit).not.toHaveBeenCalled()
  })

  it("mengubah materi menghapus peringatan tanpa perubahan, tetapi tidak error alasan", async () => {
    renderScreen()
    await ready()
    fireEvent.click(sendButton())

    type(/Materi pembelajaran/, "Pecahan campuran")

    expect(screen.queryByText("Belum ada perubahan")).toBeNull()
    expect(
      screen.getByText("Tuliskan alasan koreksi untuk Pengelola LBB.")
    ).toBeTruthy()
  })

  it("mengubah catatan juga menghapus peringatan tanpa perubahan", async () => {
    renderScreen()
    await ready()
    fireEvent.click(sendButton())

    type(/Catatan/, "Latihan soal")

    expect(screen.queryByText("Belum ada perubahan")).toBeNull()
  })

  it("mengetik alasan koreksi hanya menghapus error alasan", async () => {
    renderScreen()
    await ready()
    fireEvent.click(sendButton())

    type(/Alasan koreksi/, "Salah ketik")

    expect(
      screen.queryByText("Tuliskan alasan koreksi untuk Pengelola LBB.")
    ).toBeNull()
    expect(screen.getByText("Belum ada perubahan")).toBeTruthy()
  })

  it("menandai materi kosong", async () => {
    renderScreen()
    await ready()

    type(/Materi pembelajaran/, "   ")
    fireEvent.click(sendButton())

    expect(screen.getByText("Materi pembelajaran wajib diisi.")).toBeTruthy()
  })

  it("mengirim hanya field yang berubah, dengan teks yang di-trim", async () => {
    mocks.submit.mockImplementation(async () => mocks.session)
    renderScreen()
    await ready()

    type(/Materi pembelajaran/, "  Pecahan campuran  ")
    type(/Catatan/, " Latihan ")
    type(/Alasan koreksi/, "  Salah ketik  ")
    fireEvent.click(sendButton())

    await waitFor(() => expect(mocks.submit).toHaveBeenCalledTimes(1))
    expect(mocks.submit.mock.calls[0]).toEqual([
      "s1",
      { changes: { topic: "Pecahan campuran" }, reason: "  Salah ketik  " },
    ])
    expect(await screen.findByText("Halaman detail presensi")).toBeTruthy()
  })

  it("mengganti status sesi mengosongkan error lalu meminta alasan tidak terlaksana", async () => {
    renderScreen()
    await ready()
    fireEvent.click(sendButton())

    fireEvent.click(screen.getByRole("radio", { name: "Tidak terlaksana" }))
    expect(screen.queryByText("Belum ada perubahan")).toBeNull()
    expect(
      screen.queryByText("Tuliskan alasan koreksi untuk Pengelola LBB.")
    ).toBeNull()

    fireEvent.click(sendButton())
    expect(
      screen.getByText("Alasan tidak terlaksana wajib diisi.")
    ).toBeTruthy()
    expect(screen.queryByText("Belum ada perubahan")).toBeNull()
  })

  it("mengirim perubahan menjadi tidak terlaksana", async () => {
    mocks.submit.mockImplementation(async () => mocks.session)
    renderScreen()
    await ready()

    fireEvent.click(screen.getByRole("radio", { name: "Tidak terlaksana" }))
    type(/Alasan tidak terlaksana/, " Siswa sakit ")
    type(/Alasan koreksi/, "Sesi batal")
    fireEvent.click(sendButton())

    await waitFor(() => expect(mocks.submit).toHaveBeenCalledTimes(1))
    expect(mocks.submit.mock.calls[0]).toEqual([
      "s1",
      {
        changes: { held: false, cancelReason: "Siswa sakit" },
        reason: "Sesi batal",
      },
    ])
  })

  it("meminta jam saat sesi tidak terlaksana dikoreksi menjadi terlaksana", async () => {
    mocks.session = makeSession({
      held: false,
      cancelReason: "Siswa sakit",
      submittedAt: new Date(2026, 11, 1),
      validation: "belum_divalidasi",
    })
    renderScreen()
    await ready()

    fireEvent.click(screen.getByRole("radio", { name: "Terlaksana" }))
    fireEvent.click(sendButton())

    expect(screen.getByText("Pilih jam mulai dan selesai.")).toBeTruthy()
    expect(screen.getByText("Materi pembelajaran wajib diisi.")).toBeTruthy()
  })

  it("menampilkan error perubahan dari server", async () => {
    mocks.submit.mockRejectedValue(
      new ApiError("validation", {
        fieldErrors: { changes: "Perubahan sama dengan data saat ini." },
      })
    )
    renderScreen()
    await ready()

    type(/Materi pembelajaran/, "Pecahan campuran")
    type(/Alasan koreksi/, "Salah ketik")
    fireEvent.click(sendButton())

    expect(
      await screen.findByText("Perubahan sama dengan data saat ini.")
    ).toBeTruthy()
  })

  it("menolak koreksi untuk presensi yang sudah final", async () => {
    mocks.session = makeSession({ ...HELD, finalAt: new Date(2026, 11, 5) })
    renderScreen()

    expect(await screen.findByText("Koreksi tidak bisa diajukan")).toBeTruthy()
    expect(
      screen.getByText("Presensi sudah final dan tidak bisa dikoreksi lagi.")
    ).toBeTruthy()
  })
})
