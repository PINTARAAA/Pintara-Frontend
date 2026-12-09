import type * as React from "react"
import type { RouteObject } from "react-router"

/** Memuat komponen screen, mis. `() => import("…/bayar-tagihan").then((m) => m.BayarTagihan)`. */
type LoadScreen = () => Promise<React.ComponentType>

export type LazyScreen = () => Promise<{ Component: React.ComponentType }>

/** Route milik satu role: layar tab (kunci = path relatif) dan route lainnya. */
export type RoleRoutes = {
  tabs: Record<string, LazyScreen>
  routes: RouteObject[]
}

export const lazyScreen =
  (load: LoadScreen): LazyScreen =>
  async () => ({ Component: await load() })

/** Halaman yang tetap menampilkan bottom nav. */
export const page = (
  path: string,
  title: string,
  load: LoadScreen
): RouteObject => ({
  path,
  handle: { title },
  lazy: lazyScreen(load),
})

/** Halaman detail: bottom nav disembunyikan. */
export const detailPage = (
  path: string,
  title: string,
  load: LoadScreen
): RouteObject => ({
  path,
  handle: { title, hideBottomNav: true },
  lazy: lazyScreen(load),
})

export const placeholder = lazyScreen(() =>
  import("./placeholder").then((m) => m.default)
)
export const placeholderDetail = lazyScreen(() =>
  import("./placeholder-detail").then((m) => m.default)
)
