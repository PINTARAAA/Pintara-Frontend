// @vitest-environment jsdom
import type * as React from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, cleanup, renderHook, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { useLocationPicker } from "@/features/lokasi/hooks"
import type { LocationCandidate } from "@/types/lokasi"

const api = vi.hoisted(() => ({
  searchLocations: vi.fn(),
  reverseGeocode: vi.fn(),
}))
vi.mock("@/features/lokasi/api", () => api)

const CANDIDATE: LocationCandidate = {
  placeId: "1",
  address: "Jalan Trunojoyo, Bangkalan, Jawa Timur, 69116, Indonesia",
  district: null,
  city: "Bangkalan",
  lat: -7.0264,
  lng: 112.753,
}

function setup(text: string) {
  const onPick = vi.fn()
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )
  const view = renderHook(({ text }) => useLocationPicker({ text, onPick }), {
    wrapper,
    initialProps: { text },
  })
  return { ...view, onPick }
}

// Hook memberi jeda 600 ms sebelum mencari, jadi waitFor perlu lebih longgar.
const SLOW = { timeout: 3000 }

afterEach(cleanup)

beforeEach(() => {
  api.searchLocations.mockReset()
  api.reverseGeocode.mockReset()
})

describe("useLocationPicker: pencarian alamat", () => {
  it("tidak mencari bila teks kurang dari 3 karakter", async () => {
    const { result } = setup("Ja")
    await new Promise((resolve) => setTimeout(resolve, 800))
    expect(api.searchLocations).not.toHaveBeenCalled()
    expect(result.current.candidates).toEqual([])
    expect(result.current.noResult).toBe(false)
  })

  it("mencari dengan teks yang dipangkas hanya setelah jeda debounce", async () => {
    api.searchLocations.mockResolvedValue([CANDIDATE])
    const { result, rerender } = setup("")

    rerender({ text: "  Jalan Trunojoyo  " })
    // Belum lewat jeda: pencarian belum dikirim.
    expect(api.searchLocations).not.toHaveBeenCalled()

    await waitFor(
      () => expect(result.current.candidates).toEqual([CANDIDATE]),
      SLOW
    )
    expect(api.searchLocations).toHaveBeenCalledTimes(1)
    expect(api.searchLocations).toHaveBeenCalledWith("Jalan Trunojoyo")
  })

  it("hanya mengirim ketikan terakhir saat teks berubah cepat", async () => {
    api.searchLocations.mockResolvedValue([CANDIDATE])
    const { result, rerender } = setup("")

    rerender({ text: "Jal" })
    rerender({ text: "Jalan" })
    rerender({ text: "Jalan Trunojoyo" })

    await waitFor(() => expect(result.current.candidates).toHaveLength(1), SLOW)
    expect(api.searchLocations).toHaveBeenCalledTimes(1)
    expect(api.searchLocations).toHaveBeenCalledWith("Jalan Trunojoyo")
  })

  it("menandai noResult saat BE membalas daftar kosong", async () => {
    api.searchLocations.mockResolvedValue([])
    const { result } = setup("alamat tidak ada")
    await waitFor(() => expect(result.current.noResult).toBe(true), SLOW)
    expect(result.current.searchFailed).toBe(false)
  })

  it("menandai searchFailed saat pencarian gagal", async () => {
    api.searchLocations.mockRejectedValue(new Error("429"))
    const { result } = setup("Jalan Trunojoyo")
    await waitFor(() => expect(result.current.searchFailed).toBe(true), SLOW)
    expect(result.current.noResult).toBe(false)
  })

  it("mengosongkan kandidat ketika teks dihapus", async () => {
    api.searchLocations.mockResolvedValue([CANDIDATE])
    const { result, rerender } = setup("Jalan Trunojoyo")
    await waitFor(() => expect(result.current.candidates).toHaveLength(1), SLOW)

    rerender({ text: "" })
    // Setelah jeda debounce, pencarian dimatikan dan kandidat dikosongkan.
    await waitFor(() => expect(result.current.candidates).toEqual([]), SLOW)
  })
})

describe("useLocationPicker: memilih lokasi", () => {
  it("pickCandidate meneruskan koordinat dan alamat kandidat", () => {
    const { result, onPick } = setup("")
    act(() => result.current.pickCandidate(CANDIDATE))
    expect(onPick).toHaveBeenCalledWith({
      lat: CANDIDATE.lat,
      lng: CANDIDATE.lng,
      address: CANDIDATE.address,
      district: null,
      city: "Bangkalan",
    })
  })

  it("pickPoint memindah pin dulu, lalu melengkapi alamat dari reverse geocode", async () => {
    api.reverseGeocode.mockResolvedValue({
      lat: -7.1,
      lng: 112.7,
      address: "Kebun, Bangkalan",
      district: "Bangkalan",
      city: "Bangkalan",
    })
    const { result, onPick } = setup("")

    await act(() => result.current.pickPoint({ lat: -7.1, lng: 112.7 }))

    expect(api.reverseGeocode).toHaveBeenCalledWith(-7.1, 112.7)
    expect(onPick).toHaveBeenCalledTimes(2)
    expect(onPick).toHaveBeenNthCalledWith(1, {
      lat: -7.1,
      lng: 112.7,
      address: null,
      district: null,
      city: null,
    })
    expect(onPick).toHaveBeenNthCalledWith(2, {
      lat: -7.1,
      lng: 112.7,
      address: "Kebun, Bangkalan",
      district: "Bangkalan",
      city: "Bangkalan",
    })
  })

  it("pickPoint tetap menyimpan titik saat reverse geocode gagal", async () => {
    api.reverseGeocode.mockRejectedValue(new Error("jaringan"))
    const { result, onPick } = setup("")

    await act(() => result.current.pickPoint({ lat: -7.1, lng: 112.7 }))

    expect(onPick).toHaveBeenCalledTimes(1)
    expect(onPick).toHaveBeenCalledWith(
      expect.objectContaining({ lat: -7.1, lng: 112.7, address: null })
    )
  })

  it("pickPoint meneruskan alamat null saat geocoding BE nonaktif", async () => {
    api.reverseGeocode.mockResolvedValue({
      lat: -7.1,
      lng: 112.7,
      address: null,
      district: null,
      city: null,
    })
    const { result, onPick } = setup("")

    await act(() => result.current.pickPoint({ lat: -7.1, lng: 112.7 }))

    expect(onPick).toHaveBeenLastCalledWith({
      lat: -7.1,
      lng: 112.7,
      address: null,
      district: null,
      city: null,
    })
  })
})
