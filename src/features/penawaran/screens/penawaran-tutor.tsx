import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { formatDistanceToNowStrict } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { GraduationCapIcon, UsersIcon } from "lucide-react"
import { Link, useLocation } from "react-router"

import {
  DetailScreen,
  DataState,
  ListItem,
  Tabs,
  TabsContent,
  TabsCount,
  TabsList,
  TabsTrigger,
} from "@/components"
import { ExpandableList } from "@/features/dashboard/components"
import { tutorOffersQuery } from "@/features/penawaran/api"
import { OfferHistoryTable } from "@/features/penawaran/components"
import type { Offer } from "@/types/penawaran"
import { getErrorMessage } from "@/lib/api"

export const PENAWARAN_TUTOR = "/tutor/penawaran"

const ago = (date: Date) =>
  `${formatDistanceToNowStrict(date, { locale: localeId })} lalu`
const studentLabel = (o: Offer) =>
  `${o.student.name}, ${o.student.grade} ${o.student.level}`

function PenawaranTutor() {
  const query = useQuery(tutorOffersQuery())
  const [tab, setTab] = React.useState<"menunggu" | "riwayat" | null>(null)
  const fromAkun =
    (useLocation().state as { from?: string } | null)?.from === "akun"

  const tabValue = tab ?? (query.data?.waiting.length ? "menunggu" : "riwayat")

  const hasOffers =
    !!query.data && query.data.waiting.length + query.data.history.length > 0

  return (
    <Tabs
      value={tabValue}
      onValueChange={(value) => setTab(value as "menunggu" | "riwayat")}
      className="contents"
    >
      <DetailScreen
        title="Penawaran Mengajar"
        backLabel={fromAkun ? "Akun" : "Beranda"}
        backTo={fromAkun ? "/tutor/akun" : "/"}
        desktopHeader="page"
        desktopWidth="wide"
        subheader={
          hasOffers ? (
            <TabsList className="w-full border-b border-grayscale-border-default *:-mb-px lg:w-100">
              <TabsTrigger value="menunggu">
                Menunggu jawaban
                {query.data.waiting.length > 0 && (
                  <TabsCount>{query.data.waiting.length}</TabsCount>
                )}
              </TabsTrigger>
              <TabsTrigger value="riwayat">Riwayat</TabsTrigger>
            </TabsList>
          ) : undefined
        }
      >
        {query.isPending ? (
          <DataState state="loading" loadingLabel="Memuat penawaran…" />
        ) : query.isError ? (
          <DataState
            state="error"
            title="Penawaran gagal dimuat"
            description={getErrorMessage(query.error)}
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        ) : query.data.waiting.length + query.data.history.length === 0 ? (
          <DataState
            state="empty"
            icon={<GraduationCapIcon />}
            title="Belum ada penawaran"
            description="Penawaran mengajar dari pengelola akan muncul di sini. Anda akan diberi tahu saat ada penawaran baru."
          />
        ) : (
          <>
            <TabsContent value="menunggu" className="flex flex-col">
              {query.data.waiting.length > 0 ? (
                <ExpandableList
                  items={query.data.waiting}
                  renderItem={(o) => (
                    <ListItem
                      key={o.id}
                      icon={<UsersIcon />}
                      title={studentLabel(o)}
                      description={`${o.subjects.join(", ")}, dikirim ${ago(o.sentAt)}`}
                      chevron
                      render={<Link to={`${PENAWARAN_TUTOR}/${o.id}`} />}
                    />
                  )}
                />
              ) : (
                <DataState
                  state="empty"
                  icon={<GraduationCapIcon />}
                  title="Tidak ada penawaran yang menunggu"
                  description="Penawaran baru dari pengelola akan muncul di sini, dan Anda akan diberi tahu."
                />
              )}
            </TabsContent>

            <TabsContent value="riwayat" className="flex flex-col">
              {query.data.history.length > 0 ? (
                <div className="flex flex-col gap-ns-xs">
                  <p className="text-caption leading-normal text-grayscale-text-caption">
                    {query.data.history.length} penawaran yang sudah dijawab.
                  </p>
                  <OfferHistoryTable
                    offers={query.data.history}
                    basePath={PENAWARAN_TUTOR}
                  />
                </div>
              ) : (
                <DataState
                  state="empty"
                  title="Belum ada riwayat"
                  description="Penawaran yang sudah Anda jawab akan tercatat di sini."
                />
              )}
            </TabsContent>
          </>
        )}
      </DetailScreen>
    </Tabs>
  )
}

export { PenawaranTutor }
