import { useQuery } from "@tanstack/react-query"
import { Controller } from "react-hook-form"
import { useNavigate, useParams } from "react-router"

import {
  Button,
  Checkbox,
  DataState,
  DetailScreen,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  Switch,
} from "@/components"
import { allSubjectsQuery } from "@/features/master-data/api"
import { useSubjectForm } from "@/features/master-data/hooks"
import { LEVELS } from "@/lib/constants"
import type { Subject } from "@/types/master-data"

const LIST_PATH = "/pengelola/mapel"

function FormMapel() {
  const { subjectId } = useParams()
  const navigate = useNavigate()
  const query = useQuery({ ...allSubjectsQuery(), enabled: !!subjectId })

  if (!subjectId) return <SubjectForm />
  const found = query.data?.find((subject) => subject.id === subjectId)
  if (found) return <SubjectForm subject={found} />

  return (
    <DetailScreen
      title="Ubah Mata Pelajaran"
      backLabel="Mata Pelajaran"
      backTo={LIST_PATH}
      desktopHeader="page"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat mata pelajaran…" />
      ) : query.isError ? (
        <DataState
          state="error"
          title="Mata pelajaran gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <DataState
          state="empty"
          title="Mata pelajaran tidak ditemukan"
          description="Data ini mungkin sudah dihapus atau tautannya keliru."
          action={{
            label: "Kembali ke Mata Pelajaran",
            onClick: () => navigate(LIST_PATH, { replace: true }),
          }}
        />
      )}
    </DetailScreen>
  )
}

function SubjectForm({ subject }: { subject?: Subject }) {
  const { form, save, submit, goBack } = useSubjectForm(subject)
  const { register, control, formState } = form
  const { errors } = formState

  return (
    <DetailScreen
      title={subject ? "Ubah Mata Pelajaran" : "Tambah Mata Pelajaran"}
      backLabel="Mata Pelajaran"
      backTo={LIST_PATH}
      desktopHeader="page"
      surface="default"
      className="gap-ns-2xl"
      footer={
        <>
          <Button
            variant="secondary"
            className="hidden lg:inline-flex"
            onClick={() => goBack()}
          >
            Batal
          </Button>
          <Button onClick={submit} disabled={save.isPending}>
            {save.isPending ? "Menyimpan…" : "Simpan"}
          </Button>
        </>
      }
    >
      <form
        noValidate
        aria-label="Formulir mata pelajaran"
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
        className="flex flex-col gap-ns-l lg:max-w-xl"
      >
        <Field>
          <FieldLabel htmlFor="name" required>
            Nama mata pelajaran
          </FieldLabel>
          <Input
            id="name"
            placeholder="Contoh: Bahasa Indonesia"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "name-error" : undefined}
            {...register("name")}
          />
          {errors.name && (
            <FieldError id="name-error">{errors.name.message}</FieldError>
          )}
        </Field>

        <Controller
          control={control}
          name="levels"
          render={({ field }) => (
            <Field>
              <FieldLabel required>Jenjang</FieldLabel>
              <div className="flex flex-wrap gap-x-ns-2xl *:min-h-10">
                {LEVELS.map((level, i) => (
                  <Checkbox
                    key={level}
                    label={level}
                    ref={i === 0 ? field.ref : undefined}
                    checked={field.value.includes(level)}
                    aria-invalid={errors.levels ? true : undefined}
                    onCheckedChange={(checked) => {
                      field.onChange(
                        LEVELS.filter((l) =>
                          l === level ? checked : field.value.includes(l)
                        )
                      )
                      field.onBlur()
                    }}
                  />
                ))}
              </div>
              {errors.levels ? (
                <FieldError id="levels-error">
                  {errors.levels.message}
                </FieldError>
              ) : (
                <FieldDescription>
                  Hanya muncul di formulir untuk jenjang yang dipilih.
                </FieldDescription>
              )}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="isActive"
          render={({ field }) => (
            <Field>
              <Switch
                label="Aktif"
                checked={field.value}
                onCheckedChange={field.onChange}
              />
              <FieldDescription>
                Mata pelajaran nonaktif tidak muncul di formulir pendaftaran dan
                data tutor. Data yang sudah memakainya tidak berubah.
              </FieldDescription>
            </Field>
          )}
        />
      </form>
    </DetailScreen>
  )
}

export { FormMapel }
