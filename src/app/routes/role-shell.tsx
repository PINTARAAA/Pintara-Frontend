import type * as React from "react"
import { useLoaderData, useRouteLoaderData } from "react-router"

import { AppShell } from "@/components"
import { SidebarUserMenu } from "@/features/akun/components/account-help"
import { NotificationWatcher } from "@/features/notifikasi/components"
import type { Role } from "@/types/auth"

import { ROLE_NAV, ROLE_SIDEBAR } from "../navigation"

/* role null = tamu: Component adalah Landing page (tanpa AppShell) */
export type HomeData = { role: Role | null; Component: React.ComponentType }

export function RoleShell({ role }: { role: Role }) {
  const { main, utility, sidebarExtra } = ROLE_NAV[role]
  const sidebar = ROLE_SIDEBAR[role]
  const logoutDescription =
    sidebar?.logoutDescription ??
    "Anda perlu masuk lagi dengan email/username dan password untuk mengakses akun Anda."
  return (
    <>
      <NotificationWatcher role={role} />
      <AppShell
        items={main}
        utilityItems={utility}
        sidebarItems={[...main, ...(sidebarExtra?.main ?? [])]}
        sidebarUtilityList={utility}
        sidebarGroups={sidebar?.groups}
        /* Pengelola: semua item utilitas pindah ke footer (di atas Ciutkan sidebar) */
        sidebarFooterNav={sidebar?.utility ?? sidebarExtra?.utility}
        /* Menu pengguna: Pengaturan (halaman Akun) + Keluar */
        sidebarFooter={
          <SidebarUserMenu logoutDescription={logoutDescription} />
        }
      />
    </>
  )
}

export function HomeLayout() {
  const { role, Component } = useLoaderData() as HomeData
  if (!role) return <Component />
  return <RoleShell role={role} />
}

export function HomeIndex() {
  const { Component } = useRouteLoaderData("home") as HomeData
  return <Component />
}
