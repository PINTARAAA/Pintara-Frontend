import * as React from "react"
import { useQueryClient } from "@tanstack/react-query"
import { InfoIcon, KeyRoundIcon, LogOutIcon, PhoneIcon } from "lucide-react"
import { Link, useNavigate } from "react-router"

import { ConfirmDialog, ListItem } from "@/components"
import { SidebarNavItem } from "@/components/ui/sidebar"
import { logout } from "@/features/akun/api"
import {
  DashboardList,
  DashboardSection,
} from "@/features/dashboard/components"
import type { LbbContact } from "@/types/akun"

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
function SidebarLogoutItem({ description }: { description: string }) {
  const { openDialog, dialog } = useLogoutDialog(description)

  return (
    <>
      <SidebarNavItem
        icon={<LogOutIcon />}
        label="Keluar"
        className="text-left"
        render={<button type="button" onClick={openDialog} />}
      />
      {dialog}
    </>
  )
}

export { AccountHelp, LogoutItem, SecuritySection, SidebarLogoutItem }
