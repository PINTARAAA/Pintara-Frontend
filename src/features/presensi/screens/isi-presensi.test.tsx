// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest"

import type { TutorSession } from "@/types/presensi"

import { IsiPresensi } from "./isi-presensi"

const mocks = vi.hoisted(() => ({
  session: null as unknown as TutorSession,
  submit: vi.fn(),
  cancel: vi.fn(),
  upload: vi.fn(),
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
    submitAttendance: mocks.submit,
    uploadDocumentation: mocks.upload,
  }
})

function makeSession(startMinutesAgo: number, durationMinutes: number) {
  const start = new Date(Date.now() - startMinutesAgo * 60_000)
  start.setSeconds(0, 0)
  return {
    id: "s1",
    subject: "Matematika",
    student: {
      name: "Budi Santoso",
      parentName: "Ibu Sari",
      parentSalutation: "Ibu",
    },
    start,
    end: new Date(start.getTime() + durationMinutes * 60_000),
    record: null,
  } satisfies TutorSession
}

function renderScreen() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const router = createMemoryRouter(
    [{ path: "/tutor/presensi/:sessionId", element: <IsiPresensi /> }],
    { initialEntries: ["/tutor/presensi/s1"] }
  )
  return render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}

const saveButton = () =>
  screen.getAllByRole("button", { name: "Simpan Presensi" })[0]

beforeAll(() => {
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia
})

beforeEach(() => {
  mocks.session = makeSession(120, 90)
  mocks.submit.mockReset()
  mocks.cancel.mockReset()
  mocks.upload.mockReset()
  mocks.upload.mockImplementation(() => mocks.cancel)
})

afterEach(cleanup)

describe("IsiPresensi: formulir presensi", () => {
  it("menandai materi dan dokumentasi saat disimpan kosong", async () => {
    renderScreen()
    fireEvent.click(
      await screen
        .findAllByRole("button", { name: "Simpan Presensi" })
        .then((b) => b[0])
    )

    expect(screen.getByText("Presensi belum bisa disimpan")).toBeTruthy()
    expect(screen.getByText(/Periksa 2 isian/)).toBeTruthy()
    expect(screen.getByText("Materi pembelajaran wajib diisi.")).toBeTruthy()
    expect(screen.getByText("Dokumentasi sesi wajib diunggah.")).toBeTruthy()
    expect(screen.queryByText("Pilih jam mulai dan selesai.")).toBeNull()
    expect(mocks.submit).not.toHaveBeenCalled()
  })

  it("menghapus error satu field saat field itu diubah, tanpa validasi ulang", async () => {
    renderScreen()
    fireEvent.click(
      await screen
        .findAllByRole("button", { name: "Simpan Presensi" })
        .then((b) => b[0])
    )

    fireEvent.change(screen.getByLabelText(/Materi pembelajaran/), {
      target: { value: "Pecahan" },
    })

    expect(screen.queryByText("Materi pembelajaran wajib diisi.")).toBeNull()
    expect(screen.getByText("Dokumentasi sesi wajib diunggah.")).toBeTruthy()
    expect(screen.getByText(/Periksa 1 isian/)).toBeTruthy()
  })

  it("menolak jam selesai yang tidak setelah jam mulai", async () => {
    mocks.session = makeSession(120, 0)
    renderScreen()
    fireEvent.click(
      await screen
        .findAllByRole("button", { name: "Simpan Presensi" })
        .then((b) => b[0])
    )

    expect(
      screen.getByText("Jam selesai harus setelah jam mulai.")
    ).toBeTruthy()
  })

  it("mengosongkan semua error saat status sesi diganti, lalu meminta alasan", async () => {
    renderScreen()
    fireEvent.click(
      await screen
        .findAllByRole("button", { name: "Simpan Presensi" })
        .then((b) => b[0])
    )

    fireEvent.click(screen.getByRole("radio", { name: "Tidak terlaksana" }))
    expect(screen.queryByText("Presensi belum bisa disimpan")).toBeNull()
    expect(screen.queryByText("Materi pembelajaran wajib diisi.")).toBeNull()

    fireEvent.click(saveButton())
    expect(
      screen.getByText("Alasan tidak terlaksana wajib diisi.")
    ).toBeTruthy()
    expect(mocks.submit).not.toHaveBeenCalled()
  })

  it("mengirim alasan apa adanya saat sesi tidak terlaksana", async () => {
    mocks.submit.mockImplementation(async () => ({
      ...mocks.session,
      record: {
        held: false,
        cancelReason: "  siswa sakit  ",
        validation: "belum_divalidasi",
      },
    }))
    renderScreen()
    await screen.findAllByRole("button", { name: "Simpan Presensi" })

    fireEvent.click(screen.getByRole("radio", { name: "Tidak terlaksana" }))
    fireEvent.change(screen.getByLabelText(/Alasan tidak terlaksana/), {
      target: { value: "  siswa sakit  " },
    })
    fireEvent.click(saveButton())

    await waitFor(() => expect(mocks.submit).toHaveBeenCalledTimes(1))
    expect(mocks.submit.mock.calls[0]).toEqual([
      "s1",
      { held: false, cancelReason: "  siswa sakit  " },
    ])
    expect(await screen.findByText("Presensi tersimpan")).toBeTruthy()
  })

  it("mengunggah dokumentasi lalu mengirim payload lengkap", async () => {
    mocks.upload.mockImplementation((file: File, handlers) => {
      handlers.onProgress(50)
      handlers.onDone({
        name: file.name,
        size: file.size,
        url: "https://cdn/doc.jpg",
      })
      return mocks.cancel
    })
    mocks.submit.mockImplementation(async () => ({
      ...mocks.session,
      record: {
        held: true,
        actualStart: "x",
        actualEnd: "y",
        validation: "belum_divalidasi",
      },
    }))
    renderScreen()
    await screen.findAllByRole("button", { name: "Simpan Presensi" })

    const file = new File(["foto"], "kelas.jpg", { type: "image/jpeg" })
    fireEvent.change(document.querySelector('input[type="file"]')!, {
      target: { files: [file] },
    })
    fireEvent.change(screen.getByLabelText(/Materi pembelajaran/), {
      target: { value: " Pecahan " },
    })
    fireEvent.change(screen.getByLabelText(/Catatan pembelajaran/), {
      target: { value: "Latihan soal" },
    })
    fireEvent.click(saveButton())

    await waitFor(() => expect(mocks.submit).toHaveBeenCalledTimes(1))
    const fmt = (d: Date) =>
      `${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`
    expect(mocks.submit.mock.calls[0]).toEqual([
      "s1",
      {
        held: true,
        actualStart: fmt(mocks.session.start),
        actualEnd: fmt(mocks.session.end),
        topic: " Pecahan ",
        notes: "Latihan soal",
        attachment: { name: "kelas.jpg", size: 4, url: "https://cdn/doc.jpg" },
      },
    ])
  })

  it("menolak file berformat salah tanpa mengunggah", async () => {
    renderScreen()
    await screen.findAllByRole("button", { name: "Simpan Presensi" })

    const file = new File(["x"], "catatan.txt", { type: "text/plain" })
    fireEvent.change(document.querySelector('input[type="file"]')!, {
      target: { files: [file] },
    })

    expect(mocks.upload).not.toHaveBeenCalled()
    expect(screen.getAllByText(/Format tidak didukung/).length).toBeGreaterThan(
      0
    )
  })

  it("meminta menunggu unggahan selesai dan membatalkannya saat keluar", async () => {
    const { unmount } = renderScreen()
    await screen.findAllByRole("button", { name: "Simpan Presensi" })

    const file = new File(["foto"], "kelas.jpg", { type: "image/jpeg" })
    fireEvent.change(document.querySelector('input[type="file"]')!, {
      target: { files: [file] },
    })
    fireEvent.change(screen.getByLabelText(/Materi pembelajaran/), {
      target: { value: "Pecahan" },
    })
    fireEvent.click(saveButton())

    expect(
      screen.getByText("Tunggu hingga file selesai diunggah.")
    ).toBeTruthy()
    expect(mocks.submit).not.toHaveBeenCalled()

    unmount()
    expect(mocks.cancel).toHaveBeenCalled()
  })
})
