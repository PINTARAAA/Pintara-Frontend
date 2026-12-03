import type * as React from "react"
import { useLoaderData, useRouteLoaderData } from "react-router"

import { AppShell } from "@/components"
import { SidebarLogoutItem } from "@/features/akun/components/account-help"
import { SidebarThemeRow } from "@/features/akun/components/theme-setting"
import { NotificationWatcher } from "@/features/notifikasi/components"
import type { Role } from "@/types/auth"

import { ROLE_NAV, ROLE_SIDEBAR } from "../navigation"

/* role null = tamu: Component adalah Landing page (tanpa AppShell) */
export type HomeData = { role: Role | null; Component: React.ComponentType }

export function RoleShell({ role }: { role: Role }) {
  const { main, utility, sidebarExtra } = ROLE_NAV[role]
  const sidebar = ROLE_SIDEBAR[role]
  return (
    <>
      <NotificationWatcher role={role} />
      <AppShell
        items={main}
        utilityItems={utility}
        sidebarItems={[...main, ...(sidebarExtra?.main ?? [])]}
        sidebarUtilityList={[...(sidebarExtra?.utility ?? []), ...utility]}
        sidebarGroups={sidebar?.groups}
        sidebarUtilityItems={sidebar?.utility}
        /* Baris "Tema": pengelola di atas Notifikasi, wali/tutor di atas "Ciutkan sidebar" */
        sidebarUtilityLead={sidebar && <SidebarThemeRow />}
        sidebarToggleLead={!sidebar && <SidebarThemeRow />}
        sidebarFooter={
          sidebar && (
            <SidebarLogoutItem description={sidebar.logoutDescription} />
          )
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
