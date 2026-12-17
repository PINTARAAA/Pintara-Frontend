import * as React from "react"
import { BookOpenIcon } from "lucide-react"
import { Link } from "react-router"

import {
  DataTable,
  ListItem,
  StatusBadge,
  createDataTableColumnHelper,
} from "@/components"
import { useSubjectSearch } from "@/features/master-data/hooks"
import type { Subject } from "@/types/master-data"

const column = createDataTableColumnHelper<Subject>()
const detailPath = (subject: Subject) => `/pengelola/mapel/${subject.id}`

function SubjectTable({ subjects }: { subjects: Subject[] }) {
  const search = useSubjectSearch(subjects)

  const columns = React.useMemo(
    () =>
      column.columns([
        column.accessor("name", {
          header: "Mata pelajaran",
          enableSorting: false,
          cell: ({ row }) => (
            <Link
              to={detailPath(row.original)}
              className="font-bold text-primary-text-primary hover:underline"
            >
              {row.original.name}
            </Link>
          ),
        }),
        column.accessor((s) => s.levels.join(", "), {
          id: "levels",
          header: "Jenjang",
          enableSorting: false,
        }),
        column.accessor("isActive", {
          header: "Status",
          enableSorting: false,
          cell: ({ row }) => (
            <StatusBadge
              category="akun"
              status={row.original.isActive ? "aktif" : "nonaktif"}
            />
          ),
        }),
      ]),
    []
  )

  return (
    <DataTable
      columns={columns}
      data={search.filtered}
      searchValue={search.query}
      onSearchChange={search.setQuery}
      searchPlaceholder="Cari mata pelajaran"
      emptyTitle="Tidak ada mata pelajaran yang cocok"
      emptyDescription="Ubah kata kunci untuk melihat mata pelajaran lain."
      getRowId={(s) => s.id}
      manualPagination={false}
      manualSorting={false}
      defaultPageSize={10}
      pageSizeOptions={[10, 20, 30]}
      itemLabel="mata pelajaran"
      renderListItem={(subject) => (
        <ListItem
          key={subject.id}
          icon={<BookOpenIcon />}
          title={subject.name}
          description={`Jenjang ${subject.levels.join(", ")}`}
          badge={
            subject.isActive ? undefined : (
              <StatusBadge category="akun" status="nonaktif" />
            )
          }
          chevron
          render={<Link to={detailPath(subject)} />}
        />
      )}
    />
  )
}

export { SubjectTable }
