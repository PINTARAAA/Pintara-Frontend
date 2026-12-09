import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { CircleCheckIcon, MessageCircleIcon } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"

import {
  AlertBanner,
  Button,
  Checkbox,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  Link as TextLink,
  PhoneInput,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from "@/components"
import { submitConsultation } from "@/features/landing/api/konsultasi"
import {
  consultationSchema,
  MESSAGE_MAX,
  type ConsultationInput,
} from "@/features/landing/schemas/consultation-schema"
import { FormGroup } from "@/features/pendaftaran/components"
import { getErrorMessage, isApiError } from "@/lib/api"
import { formatPhone } from "@/lib/format"
import { cn } from "@/lib/styles"
import {
  DISTRICTS,
  LEVEL_GRADES,
  LEVELS,
  TUTOR_SUBJECTS,
} from "@/lib/constants"

const NEXT_STEPS = [
  "Pengelola LBB menghubungi Anda lewat WhatsApp untuk membahas kebutuhan belajar anak.",
  "Bila cocok, Pengelola membuatkan akun PINTARA dan mengirim informasi masuknya ke email Anda.",
  "Anda masuk, lalu mendaftarkan anak dan memilih jadwal les di aplikasi.",
]

const EMPTY: ConsultationInput = {
  parentName: "",
  whatsapp: "",
  email: "",
  studentLevel: "",
  subjects: [],
  district: "",
  message: "",
}

function ConsultationSection({
  className,
  whatsappUrl,
}: {
  className?: string
  whatsappUrl: string
}) {
  const [sent, setSent] = React.useState<{
    name: string
    whatsapp: string
  } | null>(null)

  return (
    <section
      id="konsultasi"
      aria-labelledby="konsultasi-title"
      className={cn(
        "flex scroll-mt-18 flex-col gap-ns-3xl lg:scroll-mt-22 lg:flex-row lg:items-start lg:gap-16",
        className
      )}
    >
      <div className="flex flex-col gap-ns-2xl lg:sticky lg:top-28 lg:max-w-110 lg:flex-1">
        <header className="flex flex-col gap-ns-s lg:gap-ns-l">
          <p className="text-caption leading-normal font-bold tracking-[0.08em] text-primary-text-link uppercase lg:text-subtitle">
            Konsultasi gratis
          </p>
          <h2
            id="konsultasi-title"
            className="text-h4 font-bold text-grayscale-text-title lg:text-h2"
          >
            Ceritakan kebutuhan belajar anak Anda
          </h2>
          <p className="text-[15px] leading-normal text-grayscale-text-subtitle lg:text-lg lg:leading-normal">
            Isi formulir singkat ini. Belum perlu akun, dan tidak ada biaya
            untuk konsultasi.
          </p>
        </header>

        <div className="flex flex-col gap-ns-m">
          <p className="text-body font-bold text-grayscale-text-title">
            Setelah formulir dikirim
          </p>
          <ol className="flex flex-col gap-ns-m">
            {NEXT_STEPS.map((step, i) => (
              <li
                key={step}
                className="flex gap-ns-m text-subtitle leading-normal text-grayscale-text-body"
              >
                <span
                  aria-hidden="true"
                  className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-surface-subtitle text-caption font-bold text-primary-text-primary"
                >
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="flex items-start gap-ns-m rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-l">
          <MessageCircleIcon
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-primary-text-link"
          />
          <p className="text-subtitle leading-normal text-grayscale-text-body">
            Lebih suka langsung chat?{" "}
            <TextLink
              size="sm"
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Konsultasi via WhatsApp
            </TextLink>
          </p>
        </div>
      </div>

      <div className="w-full rounded-[20px] border border-grayscale-border-default bg-grayscale-surface-default p-ns-2xl shadow-[0_12px_32px_rgba(13,38,102,0.08)] lg:flex-1 lg:rounded-[24px] lg:p-ns-4xl">
        {sent ? (
          <SentCard sent={sent} onReset={() => setSent(null)} />
        ) : (
          <ConsultationForm onSent={setSent} />
        )}
      </div>
    </section>
  )
}

function ConsultationForm({
  onSent,
}: {
  onSent: (sent: { name: string; whatsapp: string }) => void
}) {
  const form = useForm<ConsultationInput>({
    resolver: zodResolver(consultationSchema),
    defaultValues: EMPTY,
  })
  const { errors, isSubmitting } = form.formState
  const message = useWatch({ control: form.control, name: "message" })

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await submitConsultation({
        parentName: values.parentName.trim(),
        whatsapp: values.whatsapp.trim(),
        email: values.email.trim() || undefined,
        studentLevel: values.studentLevel || undefined,
        subjects: values.subjects.length > 0 ? values.subjects : undefined,
        district: values.district || undefined,
        message: values.message.trim() || undefined,
      })
      onSent({ name: values.parentName.trim(), whatsapp: values.whatsapp })
      form.reset(EMPTY)
    } catch (error) {
      const fieldErrors = isApiError(error) ? error.fieldErrors : {}
      const known = (["parentName", "whatsapp", "email"] as const).filter(
        (key) => fieldErrors[key]
      )
      for (const key of known) form.setError(key, { message: fieldErrors[key] })
      if (known.length === 0)
        form.setError("root", { message: getErrorMessage(error) })
    }
  })

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-ns-2xl">
      {errors.root?.message && (
        <AlertBanner
          status="error"
          title="Formulir belum terkirim"
          description={errors.root.message}
        />
      )}

      <div className="flex flex-col gap-ns-l">
        <Field>
          <FieldLabel htmlFor="konsultasi-nama" required>
            Nama orang tua/wali
          </FieldLabel>
          <Input
            id="konsultasi-nama"
            autoComplete="name"
            placeholder="Contoh: Siti Aminah"
            aria-invalid={errors.parentName ? true : undefined}
            aria-describedby={
              errors.parentName ? "konsultasi-nama-error" : undefined
            }
            {...form.register("parentName")}
          />
          {errors.parentName && (
            <FieldError id="konsultasi-nama-error">
              {errors.parentName.message}
            </FieldError>
          )}
        </Field>

        <div className="grid gap-ns-l lg:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="konsultasi-wa" required>
              No. WhatsApp
            </FieldLabel>
            <PhoneInput
              id="konsultasi-wa"
              autoComplete="tel"
              placeholder="0812-3456-7890"
              aria-invalid={errors.whatsapp ? true : undefined}
              aria-describedby={
                errors.whatsapp ? "konsultasi-wa-error" : undefined
              }
              {...form.register("whatsapp")}
            />
            {errors.whatsapp && (
              <FieldError id="konsultasi-wa-error">
                {errors.whatsapp.message}
              </FieldError>
            )}
          </Field>

          <Field>
            <FieldLabel htmlFor="konsultasi-email">Email</FieldLabel>
            <Input
              id="konsultasi-email"
              type="email"
              autoComplete="email"
              placeholder="nama@email.com"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={
                errors.email
                  ? "konsultasi-email-error"
                  : "konsultasi-email-help"
              }
              {...form.register("email")}
            />
            {errors.email ? (
              <FieldError id="konsultasi-email-error">
                {errors.email.message}
              </FieldError>
            ) : (
              <FieldDescription id="konsultasi-email-help">
                Opsional, untuk mengirim informasi akun.
              </FieldDescription>
            )}
          </Field>
        </div>

        <div className="grid gap-ns-l lg:grid-cols-2">
          <Controller
            control={form.control}
            name="studentLevel"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="konsultasi-jenjang">
                  Jenjang anak
                </FieldLabel>
                <Select
                  value={field.value || null}
                  onValueChange={(v) =>
                    field.onChange((v as string | null) ?? "")
                  }
                >
                  <SelectTrigger id="konsultasi-jenjang" ref={field.ref}>
                    <SelectValue placeholder="Pilih jenjang" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup className="p-0">
                      {LEVELS.map((level) => (
                        <SelectItem key={level} value={level}>
                          {level} ({LEVEL_GRADES[level]})
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="district"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="konsultasi-kecamatan">
                  Kecamatan
                </FieldLabel>
                <Select
                  value={field.value || null}
                  onValueChange={(v) =>
                    field.onChange((v as string | null) ?? "")
                  }
                >
                  <SelectTrigger id="konsultasi-kecamatan" ref={field.ref}>
                    <SelectValue placeholder="Pilih kecamatan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup className="p-0">
                      {DISTRICTS.map((district) => (
                        <SelectItem key={district} value={district}>
                          {district}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            )}
          />
        </div>

        <FormGroup
          title={
            <span className="text-subtitle">
              Mata pelajaran yang dibutuhkan
            </span>
          }
        >
          <Controller
            control={form.control}
            name="subjects"
            render={({ field }) => (
              <div className="grid grid-cols-2 gap-x-ns-l *:min-h-12 lg:flex lg:flex-wrap lg:gap-x-ns-2xl lg:*:min-h-10">
                {TUTOR_SUBJECTS.map((subject) => (
                  <Checkbox
                    key={subject}
                    label={subject}
                    checked={field.value.includes(subject)}
                    onCheckedChange={(checked) =>
                      field.onChange(
                        checked
                          ? TUTOR_SUBJECTS.filter(
                              (s) => s === subject || field.value.includes(s)
                            )
                          : field.value.filter((s) => s !== subject)
                      )
                    }
                  />
                ))}
              </div>
            )}
          />
        </FormGroup>

        <Field>
          <FieldLabel htmlFor="konsultasi-pesan">Pesan</FieldLabel>
          <Textarea
            id="konsultasi-pesan"
            maxLength={MESSAGE_MAX}
            placeholder="Contoh: anak saya kelas 8, ingin les Matematika 2× seminggu sore hari."
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={
              errors.message
                ? "konsultasi-pesan-error"
                : "konsultasi-pesan-help"
            }
            {...form.register("message")}
          />
          {errors.message ? (
            <FieldError
              id="konsultasi-pesan-error"
              counter={`${message.length}/${MESSAGE_MAX}`}
            >
              {errors.message.message}
            </FieldError>
          ) : (
            <FieldDescription
              id="konsultasi-pesan-help"
              counter={`${message.length}/${MESSAGE_MAX}`}
            >
              Opsional. Jadwal yang diinginkan, kelas, atau hal lain yang perlu
              diketahui.
            </FieldDescription>
          )}
        </Field>
      </div>

      <div className="flex flex-col gap-ns-m">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Mengirim…" : "Kirim Permintaan Konsultasi"}
        </Button>
        <p className="text-center text-caption leading-normal text-grayscale-text-caption">
          Data Anda hanya dipakai Pengelola LBB untuk menghubungi Anda.
        </p>
      </div>
    </form>
  )
}

function SentCard({
  sent,
  onReset,
}: {
  sent: { name: string; whatsapp: string }
  onReset: () => void
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    ref.current?.focus({ preventScroll: true })
    ref.current?.scrollIntoView({ behavior: "smooth", block: "center" })
  }, [])

  return (
    <div
      ref={ref}
      role="status"
      tabIndex={-1}
      className="flex flex-col items-center gap-ns-xl py-ns-2xl text-center outline-none"
    >
      <span className="flex size-16 items-center justify-center rounded-full bg-success/10">
        <CircleCheckIcon
          aria-hidden="true"
          className="size-8 text-success"
          strokeWidth={2}
        />
      </span>
      <div className="flex flex-col gap-ns-s">
        <h3 className="text-h4 font-bold text-grayscale-text-title">
          Permintaan terkirim
        </h3>
        <p className="text-body leading-normal text-grayscale-text-subtitle">
          Terima kasih, {sent.name.split(" ")[0]}. Pengelola LBB akan
          menghubungi Anda lewat WhatsApp {formatPhone(sent.whatsapp)} pada jam
          kerja.
        </p>
      </div>
      <Button variant="tertiary" onClick={onReset}>
        Kirim permintaan lain
      </Button>
    </div>
  )
}

export { ConsultationSection }
