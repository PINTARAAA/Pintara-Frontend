import { useQuery } from "@tanstack/react-query"
import { useFormContext } from "react-hook-form"

import { Card, CardContent, CardHeader, CardTitle } from "@/components"
import { sessionTypesQuery, subjectsQuery } from "@/features/master-data"
import { SummaryRow } from "@/features/pendaftaran/components/form-group"
import {
  FREQUENCY_OPTIONS,
  type PendaftaranInput,
} from "@/features/pendaftaran/schemas"
import { formatRupiah } from "@/lib/format"

function StepRingkasan({ showIntro = true }: { showIntro?: boolean }) {
  const values = useFormContext<PendaftaranInput>().getValues()
  const frequency = FREQUENCY_OPTIONS.find((f) => f.value === values.frequency)
  const subjects = useQuery(subjectsQuery()).data ?? []
  const sessionType = (useQuery(sessionTypesQuery()).data ?? []).find(
    (type) => type.id === values.sessionTypeId
  )
  const subjectNames = values.subjectIds
    .map((id) => subjects.find((subject) => subject.id === id)?.name)
    .filter((name): name is string => Boolean(name))

  const sections: { title: string; rows: [string, string][] }[] = [
    {
      title: "Data Wali",
      rows: [
        ["Nama wali", values.parentName],
        ["No. WhatsApp", values.parentPhone],
      ],
    },
    {
      title: "Data Siswa",
      rows: [
        ["Nama siswa", values.studentName],
        ["Kelas", values.grade],
        ["Sekolah", values.school],
        ["Alamat les", values.address],
      ],
    },
    {
      title: "Kebutuhan Belajar",
      rows: [
        ["Mata pelajaran", subjectNames.join(", ")],
        [
          "Jenis sesi",
          sessionType
            ? `${sessionType.name} · ${formatRupiah(sessionType.pricePerSession)}/sesi`
            : "-",
        ],
        ["Frekuensi", frequency?.label ?? "-"],
        ["Catatan", values.notes.trim() || "-"],
      ],
    },
    {
      title: "Jadwal Belajar",
      rows: [
        ["Hari", values.days.join(", ")],
        [
          "Jam mulai",
          sessionType
            ? `${values.startTime} (${sessionType.durationMinutes} menit)`
            : values.startTime,
        ],
      ],
    },
  ]

  return (
    <>
      {showIntro && (
        <p className="text-subtitle leading-normal text-grayscale-text-body">
          Periksa kembali data pendaftaran sebelum dikirim.
        </p>
      )}
      <div className="contents lg:grid lg:grid-cols-2 lg:gap-x-ns-2xl lg:gap-y-ns-l">
        {sections.map((section) => (
          <Card key={section.title} size="compact">
            <CardHeader>
              <CardTitle>{section.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="flex flex-col gap-ns-m">
                {section.rows.map(([label, value]) => (
                  <SummaryRow key={label} label={label}>
                    {value}
                  </SummaryRow>
                ))}
              </dl>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  )
}

export { StepRingkasan }
