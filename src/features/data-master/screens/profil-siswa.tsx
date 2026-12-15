import { useQuery } from "@tanstack/react-query"
import { CalendarIcon } from "lucide-react"
import { Link, useNavigate, useParams } from "react-router"

import { DetailScreen, Button, DataState } from "@/components"
import {
  initialsOf,
  isNotFoundError,
  setStudentStatus,
  studentQuery,
} from "@/features/data-master/api"
import {
  InfoCard,
  ProfileHeader,
  ProfileMenu,
  StatusToggle,
} from "@/features/data-master/components"

function ProfilSiswa() {
  const { studentId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(studentQuery(studentId))
  const student = query.data

  return (
    <DetailScreen
      title="Profil Siswa"
      backLabel="Data Siswa"
      backTo="/pengelola/siswa"
      desktopHeader="page"
      desktopActions="header"
      desktopWidth="wide"
      action={
        student && (
          <ProfileMenu
            items={[
              {
                label: "Lihat jadwal les",
                onClick: () => navigate("/pengelola/les/jadwal"),
              },
              {
                label: "Lihat tagihan",
                onClick: () => navigate("/pengelola/laporan-keuangan/tagihan"),
              },
            ]}
          />
        )
      }
      footer={
        student && (
          <>
            <StatusToggle
              status={student.status}
              shortName={student.name.split(" ")[0]}
              queryKey={["data-master", "siswa"]}
              scheduleHint="Hentikan atau selesaikan les tersebut"
              deactivateNote="Siswa tidak lagi mendapat jadwal dan tagihan baru. Riwayat les dan pembayaran tetap tersimpan."
              activeSchedules={student.lessons.length}
              onChange={(status) => setStudentStatus(student.id, status)}
            />
            <Button
              nativeButton={false}
              render={<Link to={`/pengelola/siswa/${student.id}/ubah`} />}
            >
              Ubah Alamat
            </Button>
          </>
        )
      }
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat profil siswa…" />
      ) : query.isError ? (
        isNotFoundError(query.error) ? (
          <DataState
            state="empty"
            title="Siswa tidak ditemukan"
            description="Data siswa ini mungkin sudah dihapus atau tautannya keliru."
            action={{
              label: "Kembali ke Data Siswa",
              onClick: () => navigate("/pengelola/siswa", { replace: true }),
            }}
          />
        ) : (
          <DataState
            state="error"
            title="Profil siswa gagal dimuat"
            description="Periksa koneksi Anda, lalu coba lagi."
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        )
      ) : student ? (
        <>
          <ProfileHeader
            name={student.name}
            initials={initialsOf(student.name)}
            caption={`Kelas ${student.grade} · ${student.school}`}
            status={student.status}
          />
          <div className="contents lg:grid lg:grid-cols-2 lg:gap-ns-2xl xl:grid-cols-3">
            <InfoCard
              title="Data siswa"
              rows={[
                ["Alamat les", student.address],
                ...(student.district
                  ? [["Kecamatan", student.district] as [string, string]]
                  : []),
                ...(student.city
                  ? [["Kota/Kabupaten", student.city] as [string, string]]
                  : []),
                ["Mata pelajaran", student.subjects.join(", ")],
                ["Kebutuhan belajar", student.needs],
              ]}
            />
            <InfoCard
              title="Wali & akun"
              rows={[
                ["Wali", student.guardian.name],
                ["WhatsApp", student.guardian.phone],
                [
                  "Akun wali",
                  `${student.guardian.accountActive ? "Aktif" : "Belum aktif"} · tertaut ke ${student.guardian.linkedStudents} siswa`,
                ],
              ]}
            />
            <InfoCard title="Les aktif">
              {student.lessons.length > 0 ? (
                <ul className="flex flex-col gap-ns-m">
                  {student.lessons.map((l) => (
                    <li
                      key={`${l.subject}-${l.day}`}
                      className="flex items-center gap-ns-m rounded-(--comp-radius-md) bg-grayscale-surface-subtitle px-ns-l py-ns-m leading-normal"
                    >
                      <CalendarIcon
                        aria-hidden="true"
                        className="size-5 shrink-0 text-grayscale-text-title"
                      />
                      <div className="flex min-w-0 flex-col gap-ns-2xs">
                        <p className="text-subtitle leading-normal font-bold text-grayscale-text-title">
                          {l.subject} · setiap {l.day}
                        </p>
                        <p className="text-caption leading-normal text-grayscale-text-caption">
                          {l.from}–{l.until} · {l.tutorName}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-subtitle leading-normal text-grayscale-text-caption">
                  {student.status === "nonaktif"
                    ? "Siswa sudah tidak mengikuti les."
                    : "Belum ada les aktif. Cocokkan tutor di menu Les."}
                </p>
              )}
            </InfoCard>
          </div>
        </>
      ) : null}
    </DetailScreen>
  )
}

export { ProfilSiswa }
