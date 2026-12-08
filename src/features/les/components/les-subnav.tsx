import { useLocation, useNavigate } from "react-router"

import { Tabs, TabsList, TabsTrigger } from "@/components"

const ITEMS = [
  { value: "/pengelola/les/pencocokan", label: "Pencocokan" },
  { value: "/pengelola/les/penawaran", label: "Penawaran" },
  { value: "/pengelola/les/jadwal", label: "Jadwal" },
] as const

function LesSubnav() {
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

export { LesSubnav }
