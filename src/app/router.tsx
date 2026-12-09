import {
  createBrowserRouter,
  Outlet,
  redirect,
  type RouteObject,
} from "react-router"

import {
  getSessionRole,
  redirectIfAuthenticated,
  requirePasswordChangeAccess,
  requireRole,
} from "./auth-guards"
import { ROLE_NAV, type Role } from "./navigation"
import { PageLoader } from "./page-loader"
import { pengelolaRoutes } from "./routes/pengelola"
import {
  HomeIndex,
  HomeLayout,
  RoleShell,
  type HomeData,
} from "./routes/role-shell"
import {
  lazyScreen,
  placeholder,
  placeholderDetail,
  type LazyScreen,
  type RoleRoutes,
} from "./routes/route-helpers"
import { tutorRoutes } from "./routes/tutor"
import { waliRoutes } from "./routes/wali"
import RouteError from "@/pages/error/error"
import { AppFrame } from "@/components"

const ROLE_ROUTES: Record<Role, RoleRoutes> = {
  wali: waliRoutes,
  tutor: tutorRoutes,
  pengelola: pengelolaRoutes,
}

const beranda: Record<Role, LazyScreen> = {
  wali: lazyScreen(() => import("@/pages/dashboard/beranda-wali")),
  tutor: lazyScreen(() => import("@/pages/dashboard/beranda-tutor")),
  pengelola: lazyScreen(() => import("@/pages/dashboard/beranda-pengelola")),
}

const PLACEHOLDER_DETAILS: RouteObject[] = [
  {
    path: "notifikasi",
    handle: { title: "Notifikasi", hideBottomNav: true },
    lazy: placeholderDetail,
  },
  {
    path: "contoh",
    handle: { title: "Contoh Detail", hideBottomNav: true },
    lazy: placeholderDetail,
  },
]

function roleRoutes(role: Role): RouteObject {
  const { main, utility } = ROLE_NAV[role]
  const [, ...tabs] = [...main, ...utility]
  const { tabs: tabScreens, routes: extras } = ROLE_ROUTES[role]
  return {
    path: role,
    loader: () => requireRole(role),
    element: <RoleShell role={role} />,
    children: [
      { index: true, loader: () => redirect("/") },
      ...tabs.map((tab) => {
        const path = tab.to.replace(`/${role}/`, "")
        return {
          path,
          handle: { title: tab.label },
          lazy: tabScreens[path] ?? placeholder,
        }
      }),
      ...extras,
      ...PLACEHOLDER_DETAILS.filter(
        (p) => !extras.some((route) => route.path === p.path)
      ),
    ],
  }
}

const homeRoute: RouteObject = {
  id: "home",
  loader: async (): Promise<HomeData> => {
    const role = await getSessionRole()
    if (!role) {
      const { default: Component } = await import("@/pages/landing/landing")
      return { role: null, Component }
    }
    const { Component } = await beranda[role]()
    return { role, Component }
  },
  Component: HomeLayout,
  children: [
    { index: true, handle: { title: "Beranda" }, Component: HomeIndex },
  ],
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <AppFrame>
        <Outlet />
      </AppFrame>
    ),
    errorElement: <RouteError />,
    hydrateFallbackElement: <PageLoader />,
    children: [
      homeRoute,
      {
        path: "masuk",
        loader: redirectIfAuthenticated,
        lazy: lazyScreen(() => import("@/pages/auth/login")),
      },
      {
        path: "ganti-password",
        loader: requirePasswordChangeAccess,
        lazy: lazyScreen(() => import("@/pages/auth/ganti-password")),
      },
      {
        path: "lupa-password",
        loader: redirectIfAuthenticated,
        lazy: lazyScreen(() => import("@/pages/auth/lupa-password")),
      },
      roleRoutes("wali"),
      roleRoutes("tutor"),
      roleRoutes("pengelola"),
      {
        path: "*",
        lazy: lazyScreen(() => import("@/pages/error/not-found")),
      },
    ],
  },
])
