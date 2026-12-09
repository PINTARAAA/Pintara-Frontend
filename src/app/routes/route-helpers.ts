import type * as React from "react"
import type { RouteObject } from "react-router"

type ScreenModule = { default: React.ComponentType }
type LoadScreen = () => Promise<ScreenModule>

export type LazyScreen = () => Promise<{ Component: React.ComponentType }>

/** Route milik satu role: layar tab (kunci = path relatif) dan route lainnya. */
export type RoleRoutes = {
  tabs: Record<string, LazyScreen>
  routes: RouteObject[]
}

export const toRoute = (module: ScreenModule) => ({
  Component: module.default,
})

export const lazyScreen =
  (load: LoadScreen): LazyScreen =>
  () =>
    load().then(toRoute)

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

export const placeholder = lazyScreen(() => import("./placeholder"))
export const placeholderDetail = lazyScreen(
  () => import("./placeholder-detail")
)
