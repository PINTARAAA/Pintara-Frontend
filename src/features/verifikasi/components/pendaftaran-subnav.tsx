import { useLocation, useNavigate } from "react-router"

import { Tabs, TabsList, TabsTrigger } from "@/components"

/*
 * Sub-nav Pendaftaran · Pendaftaran | Konsultasi untuk mobile, karena
 * sidebar bertingkat hanya tampil di desktop. Di desktop sub-nav ini
 * disembunyikan (lg:hidden) — navigasi lewat submenu sidebar.
 *
 * <PendaftaranSubnav /> diletakkan di `subheader` DetailScreen kedua layar
 * dengan `desktopSubheader="hidden"`.
 */
const ITEMS = [
  { value: "/pengelola/pendaftaran", label: "Pendaftaran" },
  { value: "/pengelola/konsultasi", label: "Konsultasi" },
] as const

function PendaftaranSubnav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const active =
    ITEMS.find((item) => pathname.startsWith(item.value))?.value ??
    ITEMS[0].value

  return (
    <Tabs
      value={active}
      onValueChange={(value) => navigate(value as string)}
      className="contents lg:hidden"
    >
      <TabsList className="border-grayscale-border-default -mb-ns-m w-full border-b *:-mb-px">
        {ITEMS.map((item) => (
          <TabsTrigger key={item.value} value={item.value}>
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}

export { PendaftaranSubnav }
