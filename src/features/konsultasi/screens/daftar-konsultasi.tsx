import { useQuery } from "@tanstack/react-query"
import { MessageCircleIcon } from "lucide-react"
import { Link, useSearchParams } from "react-router"

import {
  DataState,
  DetailScreen,
  ListItem,
  Tabs,
  TabsCount,
  TabsList,
  TabsTrigger,
} from "@/components"
import { ExpandableList } from "@/features/dashboard/components"
import {
  CONSULTATION_TABS,
  consultationsQuery,
  needsSummary,
} from "@/features/konsultasi/api"
import { getErrorMessage } from "@/lib/api"
import { formatDaysAgo } from "@/lib/format"
import type { Consultation, ConsultationStatus } from "@/types/konsultasi"

/*
 * P2b · Konsultasi Calon Wali (temuan #44) · `/pengelola/konsultasi`.
 * Belum ada frame Figma; pola mengikuti Manajemen Akun / Daftar.
 *
 * Permintaan dari formulir konsultasi landing page. Tab Baru · Dihubungi ·
 * Jadi akun · Ditutup (jumlah dihitung dari satu daftar, ?tab=…) → daftar
 * calon wali (kebutuhan les · kapan masuk; ketuk → detail). Dibuka dari
 * kartu Konsultasi di layar Pendaftaran.
 */
const EMPTY: Record<
  ConsultationStatus,
  { title: string; description: string }
> = {
  baru: {
    title: "Tidak ada konsultasi baru",
    description:
      "Permintaan dari formulir konsultasi di landing page akan muncul di sini.",
  },
  dihubungi: {
    title: "Belum ada yang dihubungi",
    description: "Konsultasi yang sudah Anda hubungi akan muncul di sini.",
  },
  jadi_akun: {
    title: "Belum ada akun dari konsultasi",
    description: "Calon wali yang sudah dibuatkan akun akan muncul di sini.",
  },
  ditutup: {
    title: "Belum ada konsultasi ditutup",
    description: "Konsultasi yang tidak dilanjutkan akan muncul di sini.",
  },
}

function DaftarKonsultasi() {
  const [params, setParams] = useSearchParams()
  const tab =
    CONSULTATION_TABS.find((t) => t.value === params.get("tab"))?.value ??
    "baru"
  const list = useQuery(consultationsQuery())
  const items = (list.data ?? []).filter((c) => c.status === tab)
  const countOf = (status: ConsultationStatus) =>
    (list.data ?? []).filter((c) => c.status === status).length

  return (
    <Tabs
      value={tab}
      onValueChange={(value) =>
        setParams(value === "baru" ? {} : { tab: value as string }, {
          replace: true,
        })
      }
      className="contents"
    >
      <DetailScreen
        title="Konsultasi Calon Wali"
        backLabel="Pendaftaran"
        backTo="/pengelola/pendaftaran"
        desktopHeader="page"
        desktopWidth="wide"
        desktopDescription="Permintaan dari formulir konsultasi di landing page"
        subheader={
          <TabsList className="border-grayscale-border-default -mb-ns-m w-full border-b *:-mb-px wide:mb-0 wide:w-140">
            {CONSULTATION_TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value}>
                {t.label}
                {/* Penghitung hanya untuk yang perlu ditindaklanjuti */}
                {(t.value === "baru" || t.value === "dihubungi") &&
                  countOf(t.value) > 0 && (
                    <TabsCount>{countOf(t.value)}</TabsCount>
                  )}
              </TabsTrigger>
            ))}
          </TabsList>
        }
      >
        {list.isPending ? (
          <DataState state="loading" loadingLabel="Memuat konsultasi…" />
        ) : list.isError ? (
          <DataState
            state="error"
            title="Konsultasi gagal dimuat"
            description={getErrorMessage(list.error)}
            action={{ label: "Coba lagi", onClick: () => list.refetch() }}
          />
        ) : items.length > 0 ? (
          <div className="gap-ns-m flex flex-col">
            <p className="text-caption text-grayscale-text-caption leading-normal">
              Diurutkan dari yang terbaru
            </p>
            <ExpandableList
              key={tab}
              items={items}
              renderItem={(c) => (
                <ConsultationItem key={c.id} consultation={c} />
              )}
            />
          </div>
        ) : (
          <DataState
            state="empty"
            icon={<MessageCircleIcon />}
            {...EMPTY[tab]}
          />
        )}
      </DetailScreen>
    </Tabs>
  )
}

function ConsultationItem({ consultation: c }: { consultation: Consultation }) {
  const needs = needsSummary(c)
  return (
    <ListItem
      icon={<MessageCircleIcon />}
      title={c.parentName}
      description={[
        needs || "Kebutuhan belum diisi",
        formatDaysAgo(c.createdAt),
      ].join(" · ")}
      chevron
      render={<Link to={`/pengelola/konsultasi/${c.id}`} />}
    />
  )
}

export { DaftarKonsultasi }
