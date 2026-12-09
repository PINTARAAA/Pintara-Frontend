import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import {
  ArrowRightIcon,
  BookOpenIcon,
  CalendarIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  CircleHelpIcon,
  ClipboardCheckIcon,
  FileTextIcon,
  GraduationCapIcon,
  HouseIcon,
  MailIcon,
  MenuIcon,
  MessageCircleIcon,
  ReceiptIcon,
  SettingsIcon,
  UserIcon,
  UsersIcon,
  WalletIcon,
  XIcon,
} from "lucide-react"
import { Link as RouterLink } from "react-router"

import pintaraLogo from "@/assets/pintara-logo-transparent.png"
import { Badge, Button, Link as TextLink } from "@/components"
import {
  CheckItem,
  FaqList,
  FeatureCard,
  SectionHeader,
  Step,
} from "@/features/landing/components/landing-parts"
import { ConsultationSection } from "@/features/landing/components/consultation-section"
import { LBB_CONTACT } from "@/lib/constants"
import { toWhatsAppUrl } from "@/lib/format"
import { cn } from "@/lib/styles"

const WHATSAPP_URL =
  toWhatsAppUrl(
    LBB_CONTACT.whatsapp,
    "Halo Pengelola LBB Jelajah Ilmu, saya ingin konsultasi les privat untuk anak saya."
  ) ?? `https://wa.me/${LBB_CONTACT.whatsapp}`

const NAV = [
  { id: "fitur", label: "Fitur", icon: BookOpenIcon },
  { id: "untuk-siapa", label: "Untuk Siapa", icon: UsersIcon },
  { id: "cara-kerja", label: "Cara Kerja", icon: ClipboardCheckIcon },
  { id: "faq", label: "FAQ", icon: CircleHelpIcon },
  { id: "konsultasi", label: "Konsultasi", icon: MessageCircleIcon },
] as const

const FEATURES = [
  {
    icon: <FileTextIcon />,
    title: "Pendaftaran online",
    description:
      "Isi data siswa, kebutuhan belajar, dan jadwal yang diinginkan lewat formulir bertahap — status verifikasinya bisa dipantau.",
  },
  {
    icon: <UsersIcon />,
    title: "Pencocokan tutor",
    description:
      "Pengelola mencocokkan tutor berdasarkan mata pelajaran, jenjang, jadwal, dan jarak ke alamat les.",
  },
  {
    icon: <CalendarIcon />,
    title: "Jadwal les terpusat",
    description:
      "Jadwal setiap siswa dan tutor tersusun rapi. Pengajuan perubahan jadwal tercatat dan terkonfirmasi.",
  },
  {
    icon: <ClipboardCheckIcon />,
    title: "Presensi & dokumentasi",
    description:
      "Tutor mengisi presensi beserta foto dokumentasi; wali murid memvalidasi dan memberi ulasan.",
  },
  {
    icon: <ReceiptIcon />,
    title: "Tagihan & pembayaran",
    description:
      "Tagihan dihitung dari presensi tervalidasi. Unggah bukti bayar dan lihat status lunas secara langsung.",
  },
  {
    icon: <WalletIcon />,
    title: "Honor & laporan keuangan",
    description:
      "Rekap honor tutor dan laporan keuangan LBB tersusun otomatis setiap periode.",
  },
]

const ROLES = [
  {
    title: "Wali Murid",
    description: "Pantau perkembangan les anak tanpa repot.",
    icon: UserIcon,
    tone: "primary",
    benefits: [
      ["Daftarkan siswa & pantau status"],
      ["Lihat jadwal dan ajukan perubahan"],
      [
        "Validasi presensi & beri ulasan tutor",
        "Validasi presensi & beri ulasan",
      ],
      ["Bayar tagihan dan simpan riwayat", "Bayar tagihan & simpan riwayat"],
    ],
  },
  {
    title: "Tutor",
    description: "Fokus mengajar, administrasi jadi ringkas.",
    icon: GraduationCapIcon,
    tone: "secondary",
    benefits: [
      ["Terima penawaran mengajar"],
      ["Lihat jadwal les mingguan"],
      ["Isi presensi dengan foto dokumentasi", "Isi presensi dengan foto"],
      ["Pantau status presensi & honor"],
    ],
  },
  {
    title: "Pengelola LBB",
    description: "Kendali penuh atas operasional lembaga.",
    icon: SettingsIcon,
    tone: "primary",
    benefits: [
      ["Verifikasi pendaftaran siswa"],
      ["Cocokkan dan tawarkan tutor"],
      ["Verifikasi final presensi"],
      ["Rekap honor & laporan keuangan"],
    ],
  },
] as const

const STEPS = [
  {
    title: "Konsultasi",
    description:
      "Isi formulir konsultasi (atau chat WhatsApp); Pengelola LBB menghubungi Anda untuk membahas kebutuhan belajar anak.",
  },
  {
    title: "Akun & pendaftaran",
    description:
      "Pengelola membuatkan akun; Anda melengkapi data siswa dan jadwal di PINTARA.",
  },
  {
    title: "Pencocokan tutor",
    description:
      "Pengelola mencocokkan tutor yang sesuai, lalu jadwal les ditetapkan.",
  },
  {
    title: "Les berjalan",
    description:
      "Pantau presensi, validasi pertemuan, dan bayar tagihan langsung dari aplikasi.",
  },
]

const FAQ = [
  {
    question: "Bagaimana cara mendaftarkan anak saya?",
    answer:
      "Isi formulir konsultasi di halaman ini (atau hubungi Pengelola LBB lewat WhatsApp). Setelah konsultasi, Pengelola membuatkan akun PINTARA untuk Anda, lalu Anda bisa melengkapi formulir pendaftaran siswa di aplikasi.",
  },
  {
    question: "Apakah saya bisa membuat akun sendiri?",
    answer:
      "Belum. Akun PINTARA dibuat oleh Pengelola LBB setelah konsultasi, lalu informasi masuknya dikirim ke email Anda. Karena itu, cantumkan email saat mengisi formulir konsultasi.",
  },
  {
    question: "Bagaimana tutor dipilih untuk anak saya?",
    answer:
      "Pengelola mencocokkan tutor berdasarkan mata pelajaran, jenjang, jadwal, dan jarak ke alamat les, lalu menawarkannya kepada tutor tersebut.",
  },
  {
    question: "Bagaimana tagihan les dihitung?",
    answer:
      "Tagihan dihitung dari pertemuan yang presensinya sudah tervalidasi. Rinciannya bisa dilihat di menu Tagihan, termasuk status pembayaran.",
  },
  {
    question: "Bagaimana jika jadwal les perlu diubah?",
    answer:
      "Ajukan perubahan jadwal dari menu Jadwal di aplikasi. Pengajuan akan dikonfirmasi sebelum jadwal baru berlaku.",
  },
]

const altSection = "bg-neutral-200 dark:bg-grayscale-surface-subtitle"
const sectionPad = "px-ns-xl py-14 lg:px-ns-4xl xl:px-30 lg:py-28"

function Logo({
  size = "md",
  tone = "primary",
}: {
  size?: "sm" | "md"
  tone?: "primary" | "inverse"
}) {
  return (
    <span className="flex items-center gap-ns-s lg:gap-ns-m">
      <img
        src={pintaraLogo}
        alt=""
        className={cn(
          "shrink-0 object-cover",
          size === "sm" ? "size-8" : "size-8 lg:size-10"
        )}
      />
      <span
        className={cn(
          "text-headline font-bold",
          tone === "inverse" ? "text-neutral-white" : "text-primary-text-link"
        )}
      >
        PINTARA
      </span>
    </span>
  )
}

function ConsultationButton({
  variant = "primary",
  label = "Konsultasi Gratis",
  className,
  onClick,
}: {
  variant?: "primary" | "secondary"
  label?: string
  className?: string
  onClick?: () => void
}) {
  return (
    <Button
      size="lg"
      variant={variant}
      className={className}
      nativeButton={false}
      render={<a href="#konsultasi" onClick={onClick} />}
    >
      {label}
      <ArrowRightIcon aria-hidden="true" />
    </Button>
  )
}

function useActiveSection() {
  const [active, setActive] = React.useState<string>(NAV[0].id)
  React.useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting)
        if (visible) setActive(visible.target.id)
      },
      { rootMargin: "-40% 0px -55% 0px" }
    )
    for (const item of NAV) {
      const el = document.getElementById(item.id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [])
  return active
}

function Navbar({ activeId }: { activeId: string }) {
  const [menuOpen, setMenuOpen] = React.useState(false)
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between border-b border-grayscale-border-disabled bg-grayscale-surface-default px-ns-xl py-ns-m lg:px-ns-4xl lg:py-ns-xl xl:px-30">
      <RouterLink
        to="/"
        aria-label="PINTARA, beranda"
        className="flex items-center rounded-(--comp-radius-sm) outline-none focus-visible:ring-2 focus-visible:ring-primary-border-lighter"
      >
        <span className="lg:hidden">
          <Logo />
        </span>
        <span className="hidden items-center gap-ns-m lg:flex">
          <img src={pintaraLogo} alt="" className="size-10 object-cover" />
          <span className="flex flex-col">
            <span className="text-headline font-bold text-primary-text-link">
              PINTARA
            </span>
            <span className="text-caption leading-normal text-grayscale-text-subtitle">
              {LBB_CONTACT.name}
            </span>
          </span>
        </span>
      </RouterLink>

      <nav aria-label="Navigasi halaman" className="hidden gap-ns-4xl xl:flex">
        {NAV.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className="rounded-sm text-body leading-normal text-grayscale-text-body outline-none hover:text-primary-text-link focus-visible:ring-2 focus-visible:ring-primary-border-lighter"
          >
            {item.label}
          </a>
        ))}
      </nav>

      <div className="flex items-center gap-ns-s lg:gap-ns-m">
        <Button
          variant="secondary"
          nativeButton={false}
          render={<RouterLink to="/masuk" />}
        >
          Masuk
        </Button>
        <Button
          className="hidden lg:inline-flex"
          nativeButton={false}
          render={<a href="#konsultasi" />}
        >
          Konsultasi
        </Button>
        <DialogPrimitive.Root open={menuOpen} onOpenChange={setMenuOpen}>
          <DialogPrimitive.Trigger
            aria-label="Buka menu"
            className="flex size-11 items-center justify-center rounded-(--comp-radius-md) text-grayscale-text-title outline-none focus-visible:ring-2 focus-visible:ring-primary-border-lighter xl:hidden"
          >
            <MenuIcon aria-hidden="true" className="size-6" />
          </DialogPrimitive.Trigger>
          <MobileMenu activeId={activeId} onClose={() => setMenuOpen(false)} />
        </DialogPrimitive.Root>
      </div>
    </header>
  )
}

function MobileMenu({
  activeId,
  onClose,
}: {
  activeId: string
  onClose: () => void
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className="fixed inset-0 z-50 flex flex-col bg-grayscale-surface-default transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 xl:hidden"
      >
        <DialogPrimitive.Title className="sr-only">Menu</DialogPrimitive.Title>
        <div className="flex items-center justify-between border-b border-grayscale-border-disabled px-ns-xl py-ns-m">
          <Logo />
          <DialogPrimitive.Close
            aria-label="Tutup menu"
            className="flex size-11 items-center justify-center rounded-(--comp-radius-md) bg-neutral-200 text-grayscale-text-title outline-none focus-visible:ring-2 focus-visible:ring-primary-border-lighter dark:bg-grayscale-surface-subtitle"
          >
            <XIcon aria-hidden="true" className="size-6" />
          </DialogPrimitive.Close>
        </div>
        <div className="flex flex-1 flex-col justify-between overflow-y-auto px-ns-xl pt-ns-l pb-ns-3xl">
          <nav
            aria-labelledby="landing-menu-label"
            className="flex flex-col gap-ns-s"
          >
            <p
              id="landing-menu-label"
              className="text-caption leading-normal font-bold tracking-[0.08em] text-grayscale-text-subtitle"
            >
              MENU
            </p>
            <ul className="flex flex-col">
              {NAV.map((item) => {
                const Icon = item.icon
                const active = item.id === activeId
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={onClose}
                      aria-current={active ? "location" : undefined}
                      className={cn(
                        "flex items-center gap-ns-m rounded-(--comp-radius-md) px-ns-m py-ns-l text-body leading-normal font-bold text-grayscale-text-title outline-none focus-visible:ring-2 focus-visible:ring-primary-border-lighter",
                        active &&
                          "bg-primary-surface-subtitle text-primary-text-primary"
                      )}
                    >
                      <Icon aria-hidden="true" className="size-5.5 shrink-0" />
                      <span className="flex-1">{item.label}</span>
                      <ChevronRightIcon
                        aria-hidden="true"
                        className="size-5 shrink-0 text-grayscale-text-subtitle"
                      />
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>
          <div className="flex flex-col gap-ns-m border-t border-grayscale-border-disabled pt-ns-l">
            <ConsultationButton className="w-full" onClick={onClose} />
            <Button
              size="lg"
              variant="secondary"
              className="w-full"
              nativeButton={false}
              render={<RouterLink to="/masuk" onClick={onClose} />}
            >
              Masuk ke Akun
            </Button>
            <p className="text-center text-caption leading-normal text-grayscale-text-subtitle">
              Akun dibuat oleh Pengelola LBB setelah konsultasi.
            </p>
          </div>
        </div>
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}

function AppPreview({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      inert
      className={cn(
        "flex flex-col gap-ns-l rounded-2xl border border-grayscale-border-disabled bg-grayscale-surface-default p-ns-l shadow-[0_24px_48px_rgba(13,38,102,0.12)] lg:p-ns-2xl",
        className
      )}
    >
      <div className="flex flex-col gap-ns-2xs">
        <p className="text-subtitle leading-normal text-grayscale-text-subtitle">
          Selamat sore,
        </p>
        <p className="text-headline font-bold text-grayscale-text-title">
          Ibu Sari Wulandari
        </p>
      </div>
      <div className="flex flex-col gap-ns-m rounded-(--comp-radius-md) bg-grayscale-surface-subtitle p-ns-l">
        <div className="flex items-center justify-between gap-ns-s">
          <p className="text-subtitle leading-normal font-bold text-grayscale-text-subtitle">
            Jadwal les hari ini
          </p>
          <Badge tone="success">Sudah Divalidasi</Badge>
        </div>
        <div className="flex items-center gap-ns-m">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-(--comp-radius-md) bg-primary-surface-default text-primary-text-label">
            <BookOpenIcon className="size-5.5" />
          </span>
          <div className="flex min-w-0 flex-col gap-ns-2xs leading-normal">
            <p className="text-body font-bold text-grayscale-text-title">
              Matematika · Kelas 8 SMP
            </p>
            <p className="text-subtitle text-grayscale-text-subtitle">
              16.00–17.30 · <span className="lg:hidden">Kak Dimas</span>
              <span className="hidden lg:inline">Tutor: Kak Dimas Pratama</span>
            </p>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-ns-m rounded-(--comp-radius-md) bg-grayscale-surface-subtitle p-ns-l">
        <div className="flex items-center justify-between gap-ns-s">
          <p className="text-subtitle leading-normal font-bold text-grayscale-text-subtitle">
            Tagihan November
          </p>
          <Badge tone="error">Belum Bayar</Badge>
        </div>
        <div className="flex items-center justify-between gap-ns-s">
          <div className="flex flex-col">
            <p className="text-h4 font-bold text-grayscale-text-title">
              Rp600.000
            </p>
            <p className="text-caption leading-normal text-grayscale-text-subtitle">
              8 pertemuan · jatuh tempo 10 Des
            </p>
          </div>
          <Button tabIndex={-1}>Bayar</Button>
        </div>
      </div>
    </div>
  )
}

function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className={cn(
        altSection,
        "flex flex-col gap-ns-2xl px-ns-xl pt-ns-3xl pb-12 lg:flex-row lg:items-center lg:gap-16 lg:px-ns-4xl lg:pt-24 lg:pb-26 xl:px-30"
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-ns-2xl lg:gap-ns-3xl xl:min-w-154">
        <p className="flex w-fit items-center gap-ns-s rounded-full bg-primary-surface-subtitle px-ns-m py-1.5 text-caption leading-normal font-bold text-primary-text-primary lg:px-3.5 lg:text-subtitle">
          <GraduationCapIcon
            aria-hidden="true"
            className="size-3.5 lg:size-4"
            strokeWidth={2}
          />
          <span className="lg:hidden">Sistem Informasi LBB Jelajah Ilmu</span>
          <span className="hidden lg:inline">
            Sistem Informasi Manajemen LBB Jelajah Ilmu
          </span>
        </p>
        <div className="flex flex-col gap-ns-m lg:gap-ns-l">
          <h1
            id="hero-title"
            className="text-h3 font-bold text-grayscale-text-title lg:text-h1"
          >
            Les privat anak lebih tertata — dari pendaftaran sampai pembayaran.
          </h1>
          <p className="text-body leading-normal text-grayscale-text-subtitle lg:text-lg lg:leading-normal">
            <span className="lg:hidden">
              Pantau jadwal, presensi, dan tagihan les dalam satu aplikasi —
              tanpa bolak-balik chat.
            </span>
            <span className="hidden lg:inline">
              PINTARA menghubungkan wali murid, tutor, dan pengelola LBB dalam
              satu sistem. Pantau jadwal, presensi, dan tagihan les tanpa perlu
              bolak-balik chat.
            </span>
          </p>
        </div>
        <div className="flex flex-col gap-ns-m">
          <div className="flex flex-col gap-ns-m lg:flex-row">
            <ConsultationButton className="w-full lg:w-auto" />
            <Button
              size="lg"
              variant="secondary"
              className="w-full lg:w-auto"
              nativeButton={false}
              render={<RouterLink to="/masuk" />}
            >
              Masuk ke Akun
            </Button>
          </div>
          <p className="text-center text-caption leading-normal text-grayscale-text-subtitle lg:text-left lg:text-subtitle">
            <span className="lg:hidden">
              Akun dibuat oleh Pengelola LBB setelah konsultasi.
            </span>
            <span className="hidden lg:inline">
              Akun PINTARA dibuat oleh Pengelola LBB setelah konsultasi. Sudah
              punya akun? Langsung masuk.
            </span>
          </p>
        </div>
        <AppPreview className="lg:max-w-110 xl:hidden" />
        <ul className="flex flex-col gap-ns-m lg:flex-row lg:gap-ns-2xl">
          <CheckItem>
            <span className="lg:hidden">Tutor dicocokkan sesuai kebutuhan</span>
            <span className="hidden lg:inline">Tutor dicocokkan</span>
          </CheckItem>
          <CheckItem>
            <span className="lg:hidden">
              Presensi tervalidasi oleh wali murid
            </span>
            <span className="hidden lg:inline">Presensi tervalidasi</span>
          </CheckItem>
          <CheckItem>
            <span className="lg:hidden">
              Tagihan transparan, dihitung dari presensi
            </span>
            <span className="hidden lg:inline">Tagihan transparan</span>
          </CheckItem>
        </ul>
      </div>

      <div
        aria-hidden="true"
        className="relative hidden h-130 w-130 min-w-120 shrink xl:block"
      >
        <span className="absolute top-10 left-15 size-110 rounded-full bg-primary-100 dark:bg-primary-surface-lighter" />
        <AppPreview className="absolute top-12 left-10 w-110" />
        <div className="absolute top-105 left-0 flex items-center gap-ns-m rounded-(--comp-radius-md) border border-grayscale-border-disabled bg-grayscale-surface-default px-ns-l py-ns-m shadow-[0_12px_32px_rgba(13,38,102,0.12)]">
          <CircleCheckIcon className="size-6 text-success" strokeWidth={2} />
          <div className="flex flex-col leading-normal">
            <p className="text-subtitle font-bold text-grayscale-text-title">
              Presensi tervalidasi
            </p>
            <p className="text-caption text-grayscale-text-subtitle">
              Kak Dimas · Senin, 18 Nov
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function Features() {
  return (
    <section
      id="fitur"
      aria-labelledby="fitur-title"
      className={cn(
        sectionPad,
        "flex scroll-mt-18 flex-col gap-ns-3xl bg-grayscale-surface-default lg:scroll-mt-22 lg:gap-14"
      )}
    >
      <SectionHeader
        eyebrow="Fitur utama"
        title={
          <span id="fitur-title">
            Semua urusan les privat, dalam satu tempat
          </span>
        }
        description={
          <>
            <span className="lg:hidden">
              Setiap proses tercatat dan bisa dipantau oleh pihak yang
              berkepentingan.
            </span>
            <span className="hidden lg:inline">
              Dari pendaftaran siswa hingga rekap honor tutor, setiap proses
              tercatat dan bisa dipantau oleh pihak yang berkepentingan.
            </span>
          </>
        }
      />
      <div className="grid gap-ns-m lg:grid-cols-3 lg:gap-ns-2xl">
        {FEATURES.map((f) => (
          <FeatureCard key={f.title} {...f} />
        ))}
      </div>
    </section>
  )
}

function Roles() {
  return (
    <section
      id="untuk-siapa"
      aria-labelledby="untuk-siapa-title"
      className={cn(
        sectionPad,
        altSection,
        "flex scroll-mt-18 flex-col gap-ns-3xl lg:scroll-mt-22 lg:gap-14"
      )}
    >
      <SectionHeader
        eyebrow="Untuk siapa"
        title={
          <span id="untuk-siapa-title">
            <span className="lg:hidden">Dirancang untuk tiga peran</span>
            <span className="hidden lg:inline">
              Dirancang untuk tiga peran yang saling terhubung
            </span>
          </span>
        }
        description={
          <>
            <span className="lg:hidden">
              Setiap peran melihat informasi yang relevan baginya.
            </span>
            <span className="hidden lg:inline">
              Setiap peran melihat informasi yang relevan baginya — tidak lebih,
              tidak kurang.
            </span>
          </>
        }
      />
      <div className="grid gap-ns-m lg:grid-cols-3 lg:gap-ns-2xl">
        {ROLES.map((role) => {
          const Icon = role.icon
          return (
            <article
              key={role.title}
              className="flex flex-col gap-ns-l rounded-2xl border border-grayscale-border-disabled bg-grayscale-surface-default p-ns-xl lg:gap-ns-2xl lg:p-ns-3xl"
            >
              <div className="flex items-center gap-ns-m lg:flex-col lg:items-start lg:gap-ns-2xl">
                <span
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-(--comp-radius-md) lg:size-14 [&_svg]:size-5.5 lg:[&_svg]:size-7",
                    role.tone === "secondary"
                      ? "bg-secondary-surface-subtitle text-secondary-surface-darker"
                      : "bg-primary-surface-subtitle text-primary-text-link"
                  )}
                >
                  <Icon aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-ns-s">
                  <h3 className="text-headline font-bold text-grayscale-text-title lg:text-h4">
                    {role.title}
                  </h3>
                  <p className="hidden text-body leading-normal text-grayscale-text-subtitle lg:block">
                    {role.description}
                  </p>
                </div>
              </div>
              <hr className="hidden border-grayscale-border-disabled lg:block" />
              <ul className="flex flex-col gap-ns-m lg:gap-ns-l">
                {role.benefits.map(([desktop, mobile]) => (
                  <CheckItem key={desktop}>
                    {mobile ? (
                      <>
                        <span className="lg:hidden">{mobile}</span>
                        <span className="hidden lg:inline">{desktop}</span>
                      </>
                    ) : (
                      desktop
                    )}
                  </CheckItem>
                ))}
              </ul>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function HowItWorks() {
  return (
    <section
      id="cara-kerja"
      aria-labelledby="cara-kerja-title"
      className={cn(
        sectionPad,
        "flex scroll-mt-18 flex-col gap-ns-3xl bg-grayscale-surface-default lg:scroll-mt-22 lg:gap-14"
      )}
    >
      <SectionHeader
        eyebrow="Cara kerja"
        title={<span id="cara-kerja-title">Mulai les dalam 4 langkah</span>}
        description={
          <>
            <span className="lg:hidden">
              Anda selalu tahu apa yang terjadi selanjutnya.
            </span>
            <span className="hidden lg:inline">
              Proses yang jelas sejak hari pertama, jadi Anda selalu tahu apa
              yang terjadi selanjutnya.
            </span>
          </>
        }
      />
      <ol className="grid gap-ns-2xl lg:grid-cols-2 xl:grid-cols-4">
        {STEPS.map((step, i) => (
          <Step key={step.title} number={i + 1} {...step} />
        ))}
      </ol>
    </section>
  )
}

function Faq() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className={cn(
        sectionPad,
        altSection,
        "flex scroll-mt-18 flex-col gap-ns-3xl lg:scroll-mt-22 lg:items-center lg:gap-12"
      )}
    >
      <SectionHeader
        eyebrow="FAQ"
        title={<span id="faq-title">Pertanyaan yang sering diajukan</span>}
        className="lg:max-w-200"
      />
      <div className="w-full lg:max-w-200">
        <FaqList items={FAQ} defaultOpen={0} />
      </div>
      <p className="flex flex-wrap items-center gap-ns-2xs text-body leading-normal text-grayscale-text-subtitle">
        Masih ada pertanyaan?
        <TextLink
          size="sm"
          className="lg:hidden"
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Tanya Pengelola
        </TextLink>
        <TextLink
          className="hidden lg:inline-flex"
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Tanya Pengelola LBB
        </TextLink>
      </p>
    </section>
  )
}

function CallToAction() {
  return (
    <section
      aria-labelledby="cta-title"
      className="bg-grayscale-surface-default px-ns-xl py-ns-4xl lg:px-ns-4xl lg:py-24 xl:px-30"
    >
      <div className="relative flex flex-col gap-ns-xl overflow-hidden rounded-[20px] bg-primary-surface-default px-ns-2xl py-ns-3xl text-primary-text-label lg:flex-row lg:items-center lg:justify-between lg:rounded-[24px] lg:px-16 lg:py-14">
        <span
          aria-hidden="true"
          className="absolute -top-20 left-50 size-50 rounded-full bg-neutral-white/10 lg:hidden"
        />
        <span
          aria-hidden="true"
          className="absolute top-45 -left-15 hidden size-50 rounded-full bg-neutral-white/10 lg:block"
        />
        <span
          aria-hidden="true"
          className="absolute -top-35 left-250 hidden size-80 rounded-full bg-neutral-white/10 lg:block"
        />
        <div className="relative flex flex-col gap-ns-xl lg:max-w-175 lg:gap-ns-m">
          <h2 id="cta-title" className="text-h4 font-bold lg:text-h2">
            Siap membuat les anak lebih tertata?
          </h2>
          <p className="text-[15px] leading-normal opacity-90 lg:text-lg lg:leading-normal">
            <span className="lg:hidden">
              Konsultasikan kebutuhan belajar anak Anda dengan Pengelola LBB.
            </span>
            <span className="hidden lg:inline">
              Konsultasikan kebutuhan belajar anak Anda. Pengelola LBB akan
              membantu dari pendaftaran hingga tutor siap mengajar.
            </span>
          </p>
        </div>
        <div className="relative flex flex-col items-start gap-ns-xl lg:items-center lg:gap-ns-m">
          <ConsultationButton
            variant="secondary"
            label="Isi Formulir Konsultasi"
            className="w-full lg:w-auto"
          />
          <p className="flex gap-ns-2xs text-subtitle leading-normal">
            <span className="opacity-85">Sudah punya akun?</span>
            <RouterLink
              to="/masuk"
              className="rounded-sm font-bold underline outline-none focus-visible:ring-2 focus-visible:ring-neutral-white"
            >
              Masuk
            </RouterLink>
          </p>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const contacts = [
    {
      icon: MessageCircleIcon,
      label: `WhatsApp ${LBB_CONTACT.whatsappDisplay}`,
      href: WHATSAPP_URL,
    },
    {
      icon: MailIcon,
      label: LBB_CONTACT.email,
      href: `mailto:${LBB_CONTACT.email}`,
    },
    { icon: HouseIcon, label: `Alamat ${LBB_CONTACT.name}` },
  ]
  const linkClass =
    "rounded-sm text-subtitle leading-normal text-neutral-600 outline-none hover:text-neutral-white focus-visible:ring-2 focus-visible:ring-neutral-white"

  return (
    <footer className="flex flex-col gap-ns-2xl bg-primary-900 px-ns-xl pt-ns-4xl pb-ns-3xl lg:gap-12 lg:px-ns-4xl lg:pt-18 lg:pb-ns-4xl xl:px-30">
      <div className="flex flex-col gap-ns-2xl lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col gap-ns-2xl lg:w-90 lg:gap-ns-l">
          <Logo tone="inverse" />
          <p className="text-subtitle leading-normal text-neutral-600 lg:leading-[1.5]">
            <span className="lg:hidden">
              Sistem Informasi Manajemen LBB Jelajah Ilmu.
            </span>
            <span className="hidden lg:inline">
              Sistem Informasi Manajemen LBB Jelajah Ilmu — mengelola les privat
              dari pendaftaran, jadwal, presensi, hingga pembayaran.
            </span>
          </p>
        </div>
        <div className="flex gap-20">
          <nav
            aria-label="Navigasi"
            className="hidden flex-col gap-ns-l lg:flex"
          >
            <p className="text-body font-bold text-neutral-white">Navigasi</p>
            {NAV.map((item) => (
              <a key={item.id} href={`#${item.id}`} className={linkClass}>
                {item.label}
              </a>
            ))}
          </nav>
          <nav aria-label="Akun" className="hidden flex-col gap-ns-l lg:flex">
            <p className="text-body font-bold text-neutral-white">Akun</p>
            <RouterLink to="/masuk" className={linkClass}>
              Masuk
            </RouterLink>
            <RouterLink to="/lupa-password" className={linkClass}>
              Lupa password?
            </RouterLink>
          </nav>
          <div className="flex flex-col gap-ns-m lg:gap-ns-l">
            <p className="hidden text-body font-bold text-neutral-white lg:block">
              Kontak
            </p>
            {contacts.map(({ icon: Icon, label, href }) => {
              const content = (
                <>
                  <Icon aria-hidden="true" className="size-4.5 shrink-0" />
                  {label}
                </>
              )
              return href ? (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className={cn(linkClass, "flex items-center gap-ns-s")}
                >
                  {content}
                </a>
              ) : (
                <p
                  key={label}
                  className="flex items-center gap-ns-s text-subtitle leading-normal text-neutral-600"
                >
                  {content}
                </p>
              )
            })}
          </div>
        </div>
      </div>
      <hr className="border-primary-800" />
      <div className="flex justify-between text-caption leading-normal text-neutral-600">
        <p>
          © 2026 {LBB_CONTACT.name}
          <span className="hidden lg:inline">. Hak cipta dilindungi.</span>
        </p>
        <p className="hidden lg:block">Dibuat oleh Kelompok 4 · ADPL</p>
      </div>
    </footer>
  )
}

function Landing() {
  const activeId = useActiveSection()

  React.useEffect(() => {
    const root = document.documentElement
    root.style.scrollBehavior = "smooth"
    return () => {
      root.style.scrollBehavior = ""
    }
  }, [])

  return (
    <div className="flex min-h-dvh flex-col bg-grayscale-surface-default">
      <Navbar activeId={activeId} />
      <main className="flex flex-col">
        <Hero />
        <Features />
        <Roles />
        <HowItWorks />
        <Faq />
        <ConsultationSection
          whatsappUrl={WHATSAPP_URL}
          className={cn(sectionPad, "bg-grayscale-surface-default")}
        />
        <CallToAction />
      </main>
      <Footer />
    </div>
  )
}

export { Landing }
