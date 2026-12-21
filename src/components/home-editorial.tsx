"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import {
  motion,
  useScroll,
  useTransform,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion"
import {
  ArrowUpRight,
  Car,
  ChevronDown,
  Disc,
  Gauge,
  LayoutGrid,
  MapPin,
  Sparkles,
  Upload,
  Wrench,
  Zap,
} from "lucide-react"
import { ProductCard, type ProductType } from "@/components/product-card"
import { SearchBar } from "@/components/search-bar"
import { CommunityUploadModal } from "@/components/community-upload-modal"

interface VehiclePreview {
  id: string
  brand: string
  model: string
  year: number
  suspension: string
  status: string
  images: string[]
  imagePosition: string | null
  description: string
}

interface HomeEditorialProps {
  accessoriesProducts: ProductType[]
  stickersProducts: ProductType[]
  apparelProducts: ProductType[]
  clubVehicles: VehiclePreview[]
  communityVehicles: VehiclePreview[]
  bannerIsActive: boolean
  heroBannerUrl: string | null
}

const MARQUEE_ITEMS = [
  "STANCE CULTURE",
  "LIMITED DROPS",
  "UNKNOWN GARAGE",
  "FITMENT STUDIO",
  "TALCA · LINARES",
  "STREETWEAR",
]

const TECHNICAL_TOOLS = [
  {
    code: "001",
    href: "/simulador?tab=tire-comparator",
    title: "Comparador de Neumáticos",
    description:
      "Calcula en escala real la diferencia de diámetro, ancho, perfil y desvío del velocímetro (±3%).",
    icon: Disc,
  },
  {
    code: "002",
    href: "/simulador?tab=offset",
    title: "Offset & Fitment",
    description:
      "Evalúa holgura interior hacia la suspensión y extensión exterior hacia el tapabarros.",
    icon: LayoutGrid,
  },
  {
    code: "003",
    href: "/simulador?tab=unit-converter",
    title: "Convertidor Mecánico",
    description:
      "Conversión instantánea de Nm, Lb-ft, PSI, Bar, kPa, HP, kW, MPH y km/h para taller.",
    icon: Wrench,
  },
  {
    code: "004",
    href: "/simulador?tab=weight-power",
    title: "Peso / Potencia",
    description:
      "Estima relación peso/potencia y tiempos teóricos de 0-100 km/h y 1/4 de milla.",
    icon: Zap,
  },
  {
    code: "005",
    href: "/simulador?tab=displacement",
    title: "Cilindrada y Compresión",
    description:
      "Calcula desplazamiento exacto del bloque y compresión dinámica según bore y stroke.",
    icon: Gauge,
  },
  {
    code: "006",
    href: "/tuning-ai",
    title: "Tuning IA Studio",
    description:
      "Visualiza tu vehículo con estética Stance, Drag, Offroad o Bagged mediante IA.",
    icon: Sparkles,
  },
]

const FAQ_ITEMS = [
  {
    code: "001",
    question: "¿Cómo funciona la compra de drops y el pago?",
    answer:
      "Seleccionas tus artículos o tallas en la tienda y confirmas tu pedido en el carrito. El ticket queda registrado y te redirigimos directo a WhatsApp para coordinar pago y despacho sin intermediarios.",
  },
  {
    code: "002",
    question: "¿Realizan envíos a todo Chile o retiro presencial?",
    answer:
      "Despachamos a todo Chile mediante agencias con seguimiento. Además contamos con puntos de entrega presencial coordinada en Talca y Linares.",
  },
  {
    code: "003",
    question: "¿Los drops vuelven a reponerse cuando se agotan?",
    answer:
      "Nuestras colecciones se producen en tirajes limitados. Una vez agotado un drop, puede pasar a archivo o volver solo en ediciones puntuales anunciadas por el club.",
  },
  {
    code: "004",
    question: "¿Cómo puedo sumar mi proyecto a la Comunidad o al Club?",
    answer:
      "Puedes publicar tu vehículo directamente desde el botón 'Subir mi Auto' en la sección Comunidad del Garage. Los proyectos oficiales del Club son seleccionados y gestionados por administración.",
  },
]

function SectionEyebrow({ label }: { label: string }) {
  return (
    <div className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-sm bg-foreground text-background text-[10px] font-bold">
        &raquo;
      </span>
      <span>{label}</span>
    </div>
  )
}

function BlurRevealStatement({ text }: { text: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.85", "end 0.45"],
  })

  const words = text.split(" ")

  return (
    <div ref={containerRef} className="max-w-4xl">
      <p className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12] text-foreground flex flex-wrap gap-x-[0.28em] gap-y-1">
        {words.map((word, index) => {
          const start = index / words.length
          const end = Math.min(1, start + 1.5 / words.length)
          return (
            <BlurWord
              key={`${word}-${index}`}
              word={word}
              range={[start, end]}
              progress={scrollYProgress}
              reduceMotion={!!shouldReduceMotion}
            />
          )
        })}
      </p>
    </div>
  )
}

function BlurWord({
  word,
  range,
  progress,
  reduceMotion,
}: {
  word: string
  range: [number, number]
  progress: ReturnType<typeof useScroll>["scrollYProgress"]
  reduceMotion: boolean
}) {
  const opacity = useTransform(progress, range, [0.22, 1])
  const blur = useTransform(progress, range, ["blur(4px)", "blur(0px)"])

  if (reduceMotion) {
    return <span>{word}</span>
  }

  return (
    <motion.span style={{ opacity, filter: blur }} className="inline-block will-change-[opacity,filter]">
      {word}
    </motion.span>
  )
}

function DropSection({
  eyebrow,
  title,
  href,
  ctaLabel,
  products,
  emptyTitle,
  emptyDescription,
  reduceMotion,
}: {
  eyebrow: string
  title: string
  href: string
  ctaLabel: string
  products: ProductType[]
  emptyTitle?: string
  emptyDescription?: string
  reduceMotion: boolean
}) {
  return (
    <section className="container mx-auto px-4 md:px-6 py-14 md:py-20 border-b border-border">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div className="space-y-3">
          <SectionEyebrow label={eyebrow} />
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
            {title}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href={href}
            className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-foreground hover:underline underline-offset-4"
          >
            <span>{ctaLabel}</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
          <Link
            href="/category/all"
            className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
          >
            <span>Ver todos</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card p-8 sm:p-10 text-center max-w-xl">
          <h3 className="font-display text-xl font-bold uppercase tracking-tight mb-2">
            {emptyTitle || title}
          </h3>
          <p className="text-sm text-muted-foreground">
            {emptyDescription || "Pronto publicaremos nuevos artículos en esta sección."}
          </p>
        </div>
      )}
    </section>
  )
}

export function HomeEditorial({
  accessoriesProducts,
  stickersProducts,
  apparelProducts,
  clubVehicles,
  communityVehicles,
  bannerIsActive,
  heroBannerUrl,
}: HomeEditorialProps) {
  const [openFaq, setOpenFaq] = useState<string | null>("001")
  const [isUploadOpen, setIsUploadOpen] = useState(false)
  const shouldReduceMotion = useReducedMotion()

  // Strictly use Club Member vehicles for Club branding sections
  const heroClubVehicle = clubVehicles[0]
  const introClubVehicle = clubVehicles[1] || clubVehicles[0]
  const interludeClubVehicle = clubVehicles[2] || clubVehicles[0]
  const stickyClubVehicle = clubVehicles[0]

  return (
    <main className="flex-1 flex flex-col bg-background text-foreground">
      {/* 1. Full-Bleed Rakieta-Inspired Editorial Hero (Club Car Only) */}
      <section className="relative w-full min-h-[82svh] sm:min-h-[88svh] flex flex-col justify-between overflow-hidden border-b border-border bg-[#080808] text-[#f0f0f0]">
        {heroClubVehicle?.images?.[0] ? (
          <div className="absolute inset-0 z-0">
            <img
              src={heroClubVehicle.images[0]}
              alt={`${heroClubVehicle.brand} ${heroClubVehicle.model}`}
              className="w-full h-full object-cover opacity-55 scale-[1.02]"
              style={{ objectPosition: heroClubVehicle.imagePosition || "center" }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/55 to-[#080808]/40" />
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
              backgroundSize: "56px 56px",
            }}
          />
        )}

        <div className="container mx-auto px-4 md:px-6 pt-8 sm:pt-12 relative z-10 flex items-center justify-between gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#a3a3a3]">
            Unknown Club · Chile
          </span>
          {heroClubVehicle && (
            <Link
              href={`/garage?v=${heroClubVehicle.id}`}
              className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#d4d4d4] hover:text-white transition-colors"
            >
              <span>
                Club Build: {heroClubVehicle.brand} {heroClubVehicle.model}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        <div className="container mx-auto px-4 md:px-6 pb-10 sm:pb-14 pt-16 relative z-10 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              <h1 className="font-display text-5xl sm:text-7xl xl:text-[7rem] font-bold uppercase tracking-[-0.045em] leading-[0.9] text-white">
                UNKNOWN
                <br />
                CLUB
              </h1>
            </motion.div>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 space-y-5"
            >
              <p className="text-sm sm:text-base text-[#d4d4d4] leading-relaxed max-w-md">
                Cultura automotriz stance, streetwear de edición limitada y herramientas técnicas diseñadas para quienes viven el detalle.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/category/all"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-md bg-white text-[#080808] px-6 font-mono text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#e5e5e5] transition-colors"
                >
                  Ver Todos los Productos
                </Link>
                <Link
                  href="/garage"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-md border border-white/25 bg-black/50 backdrop-blur-sm text-white px-5 font-mono text-xs font-semibold uppercase tracking-[0.14em] hover:bg-white hover:text-[#080808] transition-colors gap-2"
                >
                  <Car className="w-4 h-4" />
                  <span>Garage</span>
                </Link>
              </div>
            </motion.div>
          </div>

          <div className="pt-2 border-t border-white/10">
            <div className="pt-4 max-w-xl">
              <SearchBar />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Infinite Marquee Ticker */}
      <div className="w-full overflow-hidden border-b border-border bg-card py-4 select-none">
        <motion.div
          className="flex w-max items-center gap-10"
          animate={shouldReduceMotion ? undefined : { x: ["0%", "-50%"] }}
          transition={
            shouldReduceMotion
              ? undefined
              : { repeat: Infinity, ease: "linear", duration: 24 }
          }
        >
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <div key={idx} className="flex items-center gap-10 shrink-0">
              <span className="font-display text-sm sm:text-base font-bold uppercase tracking-[0.18em] text-foreground/85">
                {item}
              </span>
              <span className="text-muted-foreground font-mono text-xs">&bull;</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* 3. About Split — Strictly Club Member Car Photo */}
      <section className="container mx-auto px-4 md:px-6 py-16 md:py-24 border-b border-border">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            <SectionEyebrow label="El Club" />
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.05] text-foreground">
              Minimalismo industrial y postura real desde el sur.
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-lg">
              Unimos los proyectos oficiales de Unknown Club con lanzamientos limitados de indumentaria y accesorios pensados para taller, calle y pista.
            </p>
            <div className="pt-1">
              <Link
                href="/nosotros"
                className="inline-flex min-h-[48px] items-center justify-center rounded-md bg-secondary text-foreground border border-border px-6 font-mono text-xs font-semibold uppercase tracking-[0.14em] hover:bg-primary hover:text-primary-foreground transition-colors gap-2"
              >
                <span>Conocer el Club</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-[#121212]">
              {introClubVehicle?.images?.[0] ? (
                <>
                  <img
                    src={introClubVehicle.images[0]}
                    alt={`${introClubVehicle.brand} ${introClubVehicle.model} — Unknown Club`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                    style={{ objectPosition: introClubVehicle.imagePosition || "center" }}
                  />
                  <div className="absolute bottom-3 left-3 px-2.5 py-1 bg-black/80 border border-white/15 font-mono text-[10px] uppercase tracking-widest text-white">
                    Club Member · {introClubVehicle.brand} {introClubVehicle.model}
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center font-mono text-xs uppercase tracking-widest text-muted-foreground">
                  Unknown Club Official
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4. Interleaved Drop 01: Accesorios */}
      <DropSection
        eyebrow="Drop 01 · Accesorios"
        title="Accesorios."
        href="/category/accessories"
        ctaLabel="Ver Accesorios"
        products={accessoriesProducts}
        reduceMotion={!!shouldReduceMotion}
      />

      {/* 5. Interleaved Club Photo + Blur-to-Sharp Editorial Statement */}
      <section className="container mx-auto px-4 md:px-6 py-16 md:py-24 border-b border-border">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {interludeClubVehicle?.images?.[0] && (
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <Link
                href={`/garage?v=${interludeClubVehicle.id}`}
                className="group block relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-border bg-[#121212]"
              >
                <img
                  src={interludeClubVehicle.images[0]}
                  alt={`${interludeClubVehicle.brand} ${interludeClubVehicle.model}`}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  style={{ objectPosition: interludeClubVehicle.imagePosition || "center" }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#d4d4d4] block">
                      Club Member · {interludeClubVehicle.year}
                    </span>
                    <span className="font-display text-lg font-bold text-white uppercase">
                      {interludeClubVehicle.brand} {interludeClubVehicle.model}
                    </span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-white" />
                </div>
              </Link>
            </motion.div>
          )}

          <div className={interludeClubVehicle?.images?.[0] ? "lg:col-span-7 space-y-6" : "lg:col-span-12 space-y-6"}>
            <SectionEyebrow label="Esencia" />
            <BlurRevealStatement text="Cultura stance enfocada en el carácter, la postura y el diseño limpio a través de piezas limitadas y proyectos reales." />
          </div>
        </div>
      </section>

      {/* 6. Interleaved Drop 02: Stickers & Banners */}
      <DropSection
        eyebrow="Drop 02 · Stickers"
        title="Stickers & Banners."
        href="/category/stickers"
        ctaLabel="Ver Stickers"
        products={stickersProducts}
        reduceMotion={!!shouldReduceMotion}
      />

      {/* 7. Sticky Split Garage del Club (Club Member Vehicles ONLY) */}
      {clubVehicles.length > 0 && (
        <section className="container mx-auto px-4 md:px-6 py-16 md:py-24 border-b border-border">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="space-y-3">
              <SectionEyebrow label="Club Oficial" />
              <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-foreground">
                Garage del Club.
              </h2>
            </div>
            <Link
              href="/garage?tab=club"
              className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors shrink-0"
            >
              <span>Ver todos del Club</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-6 lg:sticky lg:top-24">
              <Link
                href={`/garage?v=${stickyClubVehicle.id}`}
                className="group block relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-[#121212]"
              >
                <img
                  src={stickyClubVehicle.images[0] || "/placeholder.png"}
                  alt={`${stickyClubVehicle.brand} ${stickyClubVehicle.model}`}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  style={{ objectPosition: stickyClubVehicle.imagePosition || "center" }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#d4d4d4] block">
                      Club Member · {stickyClubVehicle.year}
                    </span>
                    <span className="font-display text-xl font-bold text-white uppercase">
                      {stickyClubVehicle.brand} {stickyClubVehicle.model}
                    </span>
                  </div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#080808] shrink-0">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            </div>

            <div className="lg:col-span-6 space-y-4">
              {clubVehicles.slice(0, 4).map((vehicle, index) => (
                <motion.div
                  key={vehicle.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    href={`/garage?v=${vehicle.id}`}
                    className="group block rounded-xl border border-border bg-card p-6 hover:border-foreground/50 transition-colors space-y-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-xs text-muted-foreground tabular-nums">
                        {String(index + 1).padStart(3, "0")}
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-widest px-2.5 py-1 rounded-sm bg-white text-[#080808] font-semibold">
                        Club Member
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="font-display text-2xl font-bold tracking-tight text-foreground group-hover:underline underline-offset-4">
                        {vehicle.brand} {vehicle.model}
                      </h3>
                      <p className="font-mono text-xs text-muted-foreground tabular-nums">
                        Suspensión: {vehicle.suspension} · Año {vehicle.year}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-border text-xs font-mono uppercase tracking-widest text-muted-foreground group-hover:text-foreground transition-colors">
                      <span>Ver ficha y galería</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Comunidad Section (Separated from Club + Public Upload Button) */}
      <section className="container mx-auto px-4 md:px-6 py-16 md:py-24 border-b border-border">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-3">
            <SectionEyebrow label="Comunidad" />
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
              Garage de la Comunidad.
            </h2>
            <p className="text-sm text-muted-foreground max-w-xl">
              Espacio abierto para que entusiastas de todo Chile compartan sus proyectos y fotografías.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsUploadOpen(true)}
              className="inline-flex min-h-[48px] items-center justify-center rounded-md bg-primary text-primary-foreground px-5 font-mono text-xs font-semibold uppercase tracking-[0.14em] hover:bg-primary/90 transition-colors gap-2"
            >
              <Upload className="w-4 h-4" />
              <span>Subir mi Auto</span>
            </button>
            <Link
              href="/garage?tab=community"
              className="inline-flex min-h-[48px] items-center justify-center rounded-md border border-border bg-card px-5 font-mono text-xs font-semibold uppercase tracking-[0.14em] hover:border-foreground transition-colors gap-1.5"
            >
              <span>Ver Comunidad</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {communityVehicles.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {communityVehicles.map((vehicle, index) => (
              <motion.div
                key={vehicle.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
              >
                <Link
                  href={`/garage?v=${vehicle.id}`}
                  className="group block rounded-xl border border-border bg-card overflow-hidden hover:border-foreground/50 transition-colors"
                >
                  <div className="aspect-[4/3] w-full bg-[#121212] overflow-hidden border-b border-border">
                    <img
                      src={vehicle.images[0] || "/placeholder.png"}
                      alt={`${vehicle.brand} ${vehicle.model}`}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      style={{ objectPosition: vehicle.imagePosition || "center" }}
                    />
                  </div>
                  <div className="p-5 space-y-2">
                    <span className="inline-block font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 border border-border text-muted-foreground">
                      Comunidad
                    </span>
                    <h3 className="font-display text-xl font-bold uppercase tracking-tight text-foreground group-hover:underline underline-offset-4">
                      {vehicle.brand} {vehicle.model}
                    </h3>
                    <p className="font-mono text-xs text-muted-foreground tabular-nums">
                      {vehicle.suspension} · {vehicle.year}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground mb-4">
              Sé el primero en publicar tu vehículo en el Garage de la Comunidad.
            </p>
            <button
              type="button"
              onClick={() => setIsUploadOpen(true)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-primary text-primary-foreground px-5 font-mono text-xs font-semibold uppercase tracking-widest gap-2"
            >
              <Upload className="w-4 h-4" />
              <span>Subir mi Auto</span>
            </button>
          </div>
        )}
      </section>

      {/* 9. Interleaved Drop 03: Apparel + Full Collection CTA */}
      <DropSection
        eyebrow="Drop 03 · Apparel"
        title="Apparel."
        href="/category/apparel"
        ctaLabel="Ver Apparel"
        products={apparelProducts}
        emptyTitle="Próximo Drop Apparel"
        emptyDescription="Streetwear exclusivo y prendas oficiales de Unknown Club disponibles próximamente."
        reduceMotion={!!shouldReduceMotion}
      />

      {/* 10. Mapa Interlude Banner */}
      <section className="container mx-auto px-4 md:px-6 py-16 md:py-24 border-b border-border">
        <div className="rounded-xl border border-border bg-card p-6 sm:p-10 grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-5">
            <SectionEyebrow label="Mapa" />
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Mapa de la Comunidad.
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base leading-relaxed max-w-lg">
              Explora las zonas de circulación de miembros y proyectos activos en todo Chile desde nuestro mapa interactivo.
            </p>
            <Link
              href="/mapa"
              className="inline-flex min-h-[48px] items-center justify-center rounded-md bg-primary text-primary-foreground px-6 font-mono text-xs font-semibold uppercase tracking-[0.14em] hover:bg-primary/90 transition-colors gap-2"
            >
              <MapPin className="w-4 h-4" />
              <span>Abrir Mapa Interactivo</span>
            </Link>
          </div>

          <div className="md:col-span-5 h-56 sm:h-64 rounded-lg bg-[#080808] border border-border flex flex-col justify-between p-5 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "linear-gradient(to right, #262626 1px, transparent 1px), linear-gradient(to bottom, #262626 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />
            <span className="relative z-10 font-mono text-[11px] uppercase tracking-widest text-[#8a8a8a]">
              Talca · Linares · Chile
            </span>
            <svg
              className="relative z-10 w-full h-32 text-white"
              viewBox="0 0 320 120"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="160" cy="60" r="36" stroke="#404040" strokeDasharray="4 4" />
              <circle cx="160" cy="60" r="56" stroke="#262626" strokeDasharray="6 6" />
              <circle cx="105" cy="42" r="4" fill="#ffffff" />
              <circle cx="160" cy="60" r="5" fill="#ffffff" />
              <circle cx="220" cy="76" r="4" fill="#a3a3a3" />
            </svg>
            <span className="relative z-10 font-mono text-[11px] text-[#d4d4d4]">
              35.4264° S, 71.6554° W
            </span>
          </div>
        </div>
      </section>

      {/* 11. Asymmetric Tools Grid */}
      <section className="container mx-auto px-4 md:px-6 py-16 md:py-24 border-b border-border">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          <div className="lg:col-span-4 space-y-4">
            <SectionEyebrow label="Toolbox" />
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Herramientas Técnicas.
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Calculadoras de fitment, neumáticos, mecánica e IA diseñadas para planificar tu proyecto.
            </p>
            <div className="pt-2">
              <Link
                href="/simulador"
                className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-foreground hover:underline underline-offset-4"
              >
                <span>Abrir Suite</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {TECHNICAL_TOOLS.map((tool, index) => {
              const Icon = tool.icon
              return (
                <motion.div
                  key={tool.code}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    href={tool.href}
                    className="group flex flex-col justify-between gap-5 h-full rounded-xl border border-border bg-card p-6 hover:border-foreground/50 transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-muted-foreground tabular-nums">
                          {tool.code}
                        </span>
                        <Icon className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                      </div>
                      <h3 className="font-display text-lg font-bold tracking-tight text-foreground group-hover:underline underline-offset-4">
                        {tool.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {tool.description}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-widest text-muted-foreground group-hover:text-foreground transition-colors">
                      Abrir <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 12. Sticky-Left / Accordion-Right FAQ */}
      <section className="container mx-auto px-4 md:px-6 py-16 md:py-24 border-b border-border">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
            <SectionEyebrow label="FAQ" />
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-foreground">
              Preguntas.
            </h2>
            <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
              Respuestas rápidas sobre drops, despachos en Chile y cómo sumar tu vehículo a la comunidad.
            </p>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaq === item.code
              return (
                <div
                  key={item.code}
                  className="rounded-xl border border-border bg-card overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : item.code)}
                    aria-expanded={isOpen}
                    className="w-full min-h-[60px] px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-secondary/40 transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="font-mono text-xs text-muted-foreground shrink-0 tabular-nums">
                        {item.code}
                      </span>
                      <span className="font-display text-sm sm:text-base font-semibold text-foreground">
                        {item.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-foreground" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pl-14 text-sm text-muted-foreground leading-relaxed">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 13. Optional Admin Promotional Banner */}
      {bannerIsActive && heroBannerUrl && (
        <section className="container mx-auto px-4 md:px-6 py-12 md:py-16">
          <div className="w-full rounded-xl border border-border overflow-hidden bg-card">
            <div className="aspect-[3/1] md:aspect-[4/1]">
              <img
                src={heroBannerUrl}
                alt="Unknown Club Promoción Especial"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>
      )}

      {/* Community Upload Modal directly accessible from Home */}
      <CommunityUploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
      />
    </main>
  )
}
