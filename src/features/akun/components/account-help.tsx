import * as React from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
  ChevronsUpDownIcon,
  InfoIcon,
  KeyRoundIcon,
  LogOutIcon,
  PhoneIcon,
  SettingsIcon,
} from "lucide-react"
import { Link, useNavigate } from "react-router"

import {
  ConfirmDialog,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  ListItem,
} from "@/components"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { logout } from "@/features/akun/api"
import { sessionQuery } from "@/features/auth/api"
import {
  DashboardList,
  DashboardSection,
  InitialsAvatar,
} from "@/features/dashboard/components"
import type { LbbContact } from "@/types/akun"
import type { Role } from "@/types/auth"

import { ThemeSetting } from "./theme-setting"

/*
 * Bagian bawah layar Akun (W8 · T6): Tampilan (pilihan tema, di luar
 * Figma) → Keamanan (Ganti password, temuan #36, di luar Figma) → Bantuan
 * (Hubungi Pengelola LBB via WhatsApp, Tentang PINTARA) → Keluar.
 */
function AccountHelp({
  lbbContact,
  appVersion,
  logoutDescription,
}: {
  lbbContact: LbbContact
  appVersion: string
  logoutDescription: string
}) {
  const [aboutOpen, setAboutOpen] = React.useState(false)

  return (
    <>
      <ThemeSetting />

      <SecuritySection />

      <DashboardSection title="Bantuan">
        <DashboardList>
          <ListItem
            icon={<PhoneIcon />}
            title="Hubungi Pengelola LBB"
            description={`WhatsApp ${lbbContact.name} · ${lbbContact.display}`}
            chevron
            render={
              <a
                href={`https://wa.me/${lbbContact.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          />
          <ListItem
            icon={<InfoIcon />}
            title="Tentang PINTARA"
            description={`Versi ${appVersion}`}
            chevron
            render={<button type="button" onClick={() => setAboutOpen(true)} />}
          />
        </DashboardList>
      </DashboardSection>

      <LogoutItem description={logoutDescription} />

      <ConfirmDialog
        open={aboutOpen}
        onOpenChange={setAboutOpen}
        showCancel={false}
        title="Tentang PINTARA"
        description={`PINTARA membantu wali murid, tutor, dan Pengelola LBB mengelola les privat: pendaftaran, jadwal, presensi, dan pembayaran. Versi ${appVersion}.`}
        confirmLabel="Tutup"
        onConfirm={() => undefined}
      />
    </>
  )
}

/* Temuan #36 · Keamanan: Ganti password (semua peran) */
function SecuritySection() {
  return (
    <DashboardSection title="Keamanan">
      <DashboardList>
        <ListItem
          icon={<KeyRoundIcon />}
          title="Ganti password"
          description="Buat password baru untuk masuk"
          chevron
          render={<Link to="/ganti-password" />}
        />
      </DashboardList>
    </DashboardSection>
  )
}

/*
 * Grup "Keluar" (W8 · T6 · P1): Confirmation modal, lalu ke
 * /masuk?alasan=keluar setelah cache data dibuang.
 */
function useLogoutDialog(description: string) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [open, setOpen] = React.useState(false)

  const handleLogout = async () => {
    await logout()
    /* Buang data akun sebelumnya agar tidak tampil ke pengguna berikutnya */
    queryClient.clear()
    navigate("/masuk?alasan=keluar", { replace: true })
  }

  const dialog = (
    <ConfirmDialog
      open={open}
      onOpenChange={setOpen}
      showIcon={false}
      showDismiss={false}
      title="Keluar dari PINTARA?"
      description={description}
      confirmLabel="Keluar"
      onConfirm={handleLogout}
    />
  )

  return { openDialog: () => setOpen(true), dialog }
}

function LogoutItem({ description }: { description: string }) {
  const { openDialog, dialog } = useLogoutDialog(description)

  return (
    <>
      <DashboardList>
        <ListItem
          icon={<LogOutIcon />}
          title="Keluar"
          render={<button type="button" onClick={openDialog} />}
        />
      </DashboardList>
      {dialog}
    </>
  )
}

/* Item "Keluar" di sidebar desktop (Figma → Sidebar / Pengelola) */
const AKUN_PATH: Record<Role, string> = {
  wali: "/wali/akun",
  tutor: "/tutor/akun",
  pengelola: "/pengelola/lainnya",
}

const ROLE_LABEL: Record<Role, string> = {
  wali: "Wali Murid",
  tutor: "Tutor",
  pengelola: "Pengelola LBB",
}

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

/*
 * Menu pengguna di footer sidebar desktop: baris profil (avatar + nama +
 * peran) membuka Pengaturan (halaman Akun per peran) dan Keluar. Profil
 * sengaja tidak dipakai lagi sebagai item menu terpisah.
 */
function SidebarUserMenu({ logoutDescription }: { logoutDescription: string }) {
  const { data: user } = useQuery(sessionQuery())
  const { openDialog, dialog } = useLogoutDialog(logoutDescription)
  const { state } = useSidebar()
  const collapsed = state === "collapsed"

  if (!user) return null

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                tooltip={user.name}
                className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
              />
            }
          >
            <InitialsAvatar
              initials={initialsOf(user.name)}
              src={user.avatarUrl}
              className="size-8"
            />
            {!collapsed && (
              <span className="grid min-w-0 flex-1 text-left leading-tight">
                <span className="truncate text-subtitle font-bold">
                  {user.name}
                </span>
                <span className="truncate text-caption text-sidebar-foreground/70">
                  {ROLE_LABEL[user.role]}
                </span>
              </span>
            )}
            {!collapsed && (
              <ChevronsUpDownIcon className="ml-auto size-4 shrink-0" />
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="right"
            align="end"
            sideOffset={8}
            className="w-60"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex items-center gap-ns-s">
                <InitialsAvatar
                  initials={initialsOf(user.name)}
                  src={user.avatarUrl}
                  size="sm"
                />
                <span className="flex min-w-0 flex-col leading-normal">
                  <span className="truncate font-bold text-grayscale-text-title">
                    {user.name}
                  </span>
                  <span className="truncate text-caption text-grayscale-text-caption">
                    {ROLE_LABEL[user.role]}
                  </span>
                </span>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link to={AKUN_PATH[user.role]} />}>
              <SettingsIcon />
              Pengaturan
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={openDialog}>
              <LogOutIcon />
              Keluar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
      {dialog}
    </SidebarMenu>
  )
}

export {
  AccountHelp,
  LogoutItem,
  SecuritySection,
  SidebarUserMenu,
}
