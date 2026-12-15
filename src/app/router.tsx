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
import RouteError from "./routes/route-error"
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
import { AppFrame } from "@/components"

const ROLE_ROUTES: Record<Role, RoleRoutes> = {
  wali: waliRoutes,
  tutor: tutorRoutes,
  pengelola: pengelolaRoutes,
}

const beranda: Record<Role, LazyScreen> = {
  wali: lazyScreen(() =>
    import("@/features/dashboard/screens/wali-dashboard").then(
      (m) => m.WaliDashboard
    )
  ),
  tutor: lazyScreen(() =>
    import("@/features/dashboard/screens/tutor-dashboard").then(
      (m) => m.TutorDashboard
    )
  ),
  pengelola: lazyScreen(() =>
    import("@/features/dashboard/screens/pengelola-dashboard").then(
      (m) => m.PengelolaDashboard
    )
  ),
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
      const { Landing: Component } =
        await import("@/features/landing/screens/landing")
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
        lazy: lazyScreen(() =>
          import("@/features/auth/screens/masuk").then((m) => m.Masuk)
        ),
      },
      {
        path: "ganti-password",
        loader: requirePasswordChangeAccess,
        lazy: lazyScreen(() =>
          import("@/features/auth/screens/ganti-password").then(
            (m) => m.GantiPassword
          )
        ),
      },
      {
        path: "lupa-password",
        loader: redirectIfAuthenticated,
        lazy: lazyScreen(() =>
          import("@/features/auth/screens/lupa-password").then(
            (m) => m.LupaPassword
          )
        ),
      },
      roleRoutes("wali"),
      roleRoutes("tutor"),
      roleRoutes("pengelola"),
      {
        path: "*",
        lazy: lazyScreen(() =>
          import("./routes/not-found").then((m) => m.default)
        ),
      },
    ],
  },
])
