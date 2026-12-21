import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { FeaturedProducts } from "@/components/featured-products"
import { SearchBar } from "@/components/search-bar"
import { getStoreSettings } from "@/actions/settings"
import {
  Car,
  Gauge,
  MapPin,
  Wrench,
  Sparkles,
  LayoutGrid,
  Disc,
  ArrowUpRight,
  Zap,
} from "lucide-react"

export const dynamic = "force-dynamic"

const TECHNICAL_TOOLS = [
  {
    href: "/simulador?tab=tire-comparator",
    title: "Comparador de Neumáticos",
    description:
      "Calcula en escala real la diferencia de diámetro, ancho, perfil y desvío del velocímetro (±3%).",
    cta: "Abrir comparador",
    icon: Disc,
  },
  {
    href: "/simulador?tab=offset",
    title: "Simulador de Offset & Fitment",
    description:
      "Evalúa la holgura interior hacia la suspensión y extensión exterior hacia el tapabarros.",
    cta: "Simular offset",
    icon: LayoutGrid,
  },
  {
    href: "/simulador?tab=unit-converter",
    title: "Convertidor Mecánico",
    description:
      "Conversión instantánea de Nm, Lb-ft, PSI, Bar, kPa, HP, kW, MPH y km/h para taller.",
    cta: "Abrir convertidor",
    icon: Wrench,
  },
  {
    href: "/simulador?tab=weight-power",
    title: "Peso / Potencia",
    description:
      "Estima relación peso/potencia y tiempos teóricos de 0-100 km/h y 1/4 de milla según tracción.",
    cta: "Estimar tiempos",
    icon: Zap,
  },
  {
    href: "/simulador?tab=displacement",
    title: "Cilindrada y Compresión",
    description:
      "Calcula desplazamiento exacto del bloque y relación de compresión dinámica según bore y stroke.",
    cta: "Cubicar motor",
    icon: Gauge,
  },
  {
    href: "/tuning-ai",
    title: "Tuning IA Studio",
    description:
      "Visualiza tu vehículo con estética Stance, Drag, Offroad o Bagged mediante generación asistida.",
    cta: "Probar Tuning IA",
    icon: Sparkles,
  },
]

export default async function Home() {
  const latestProducts = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    take: 12,
  })

  const allVehicleIds = await prisma.vehicle.findMany({
    select: { id: true },
  })

  const randomIds = allVehicleIds
    .sort(() => 0.5 - Math.random())
    .slice(0, 3)
    .map((v) => v.id)

  const latestVehicles = await prisma.vehicle.findMany({
    where: {
      id: { in: randomIds },
    },
  })

  const settings = await getStoreSettings()

  return (
    <main className="flex-1 flex flex-col">
      {/* Editorial Hero */}
      <section className="relative w-full border-b border-border bg-background overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="container mx-auto px-4 md:px-6 py-14 sm:py-20 lg:py-28 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-6 sm:space-y-8">
            <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl font-bold tracking-[-0.04em] uppercase text-foreground leading-[0.95]">
              UNKNOWN CLUB
            </h1>

            <p className="mx-auto max-w-xl text-sm sm:text-base md:text-lg text-muted-foreground font-mono uppercase tracking-[0.14em]">
              Stance Culture · Limited Streetwear · Technical Garage
            </p>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-3 justify-center items-center pt-2">
              <Link
                href="/category/all"
                className="col-span-2 sm:col-span-1 inline-flex min-h-[48px] items-center justify-center bg-primary px-7 text-xs font-mono font-semibold text-primary-foreground uppercase tracking-[0.16em] hover:bg-primary/90 transition-colors"
              >
                Explorar Colección
              </Link>
              <Link
                href="/garage"
                className="inline-flex min-h-[48px] items-center justify-center border border-border bg-card px-5 text-xs font-mono font-semibold text-foreground uppercase tracking-[0.14em] hover:border-foreground transition-colors gap-2"
              >
                <Car className="w-4 h-4" /> Garage
              </Link>
              <Link
                href="/simulador"
                className="inline-flex min-h-[48px] items-center justify-center border border-border bg-card px-5 text-xs font-mono font-semibold text-foreground uppercase tracking-[0.14em] hover:border-foreground transition-colors gap-2"
              >
                <Wrench className="w-4 h-4" /> Herramientas
              </Link>
            </div>

            <div className="pt-2">
              <SearchBar />
            </div>
          </div>
        </div>
      </section>

      {/* Exclusive Drops */}
      <section className="container mx-auto px-4 md:px-6 py-14 md:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 border-b border-border pb-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-foreground">
              Exclusive Drops
            </h2>
            <p className="text-xs sm:text-sm font-mono uppercase tracking-widest text-muted-foreground">
              Artículos limitados diseñados para miembros y entusiastas.
            </p>
          </div>
          <Link
            href="/category/all"
            className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-foreground hover:underline underline-offset-4 shrink-0"
          >
            Ver colección completa <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {latestProducts.length > 0 ? (
          <FeaturedProducts products={latestProducts} />
        ) : (
          <div className="py-12 text-center border border-border bg-card">
            <p className="text-muted-foreground font-mono text-sm">
              Pronto publicaremos nuevos lanzamientos aquí.
            </p>
          </div>
        )}
      </section>

      {/* Garage del Club */}
      {latestVehicles.length > 0 && (
        <section className="border-t border-border bg-secondary/20">
          <div className="container mx-auto px-4 md:px-6 py-14 md:py-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 border-b border-border pb-6">
              <div className="space-y-1.5">
                <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-foreground">
                  Garage del Club
                </h2>
                <p className="text-xs sm:text-sm font-mono uppercase tracking-widest text-muted-foreground">
                  Proyectos stance, fitment y fichas técnicas de la comunidad.
                </p>
              </div>
              <Link
                href="/garage"
                className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-foreground hover:underline underline-offset-4 shrink-0"
              >
                Explorar Garage <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {latestVehicles.map((vehicle) => (
                <Link
                  href={`/garage?v=${vehicle.id}`}
                  key={vehicle.id}
                  className="group border border-border bg-card overflow-hidden hover:border-foreground/50 transition-colors flex flex-col"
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
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <span className="inline-block text-[10px] font-mono uppercase tracking-widest border border-border px-2 py-0.5 text-muted-foreground mb-2">
                        {vehicle.status}
                      </span>
                      <h3 className="font-display font-bold text-lg text-foreground uppercase tracking-tight">
                        {vehicle.brand} {vehicle.model}
                      </h3>
                    </div>
                    <p className="text-xs text-muted-foreground font-mono tabular-nums">
                      {vehicle.suspension} · {vehicle.year}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Mapa de la Comunidad */}
      <section className="border-t border-border bg-background">
        <div className="container mx-auto px-4 md:px-6 py-14 md:py-20">
          <div className="border border-border bg-card p-6 sm:p-10 grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                <MapPin className="w-3.5 h-3.5" /> Geolocalización del Club
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-foreground">
                Mapa de la Comunidad
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base leading-relaxed max-w-prose">
                Descubre cómo se distribuye Unknown Club. Nuestro mapa interactivo muestra zonas de circulación de miembros y proyectos activos en todo Chile.
              </p>
              <div className="pt-1">
                <Link
                  href="/mapa"
                  className="inline-flex min-h-[48px] items-center justify-center border border-foreground bg-primary text-primary-foreground px-6 text-xs font-mono font-semibold uppercase tracking-[0.14em] hover:bg-primary/90 transition-colors gap-2"
                >
                  <MapPin className="w-4 h-4" /> Ver Mapa Interactivo
                </Link>
              </div>
            </div>

            <div className="h-60 sm:h-64 bg-[#080808] border border-border flex items-center justify-center p-4 relative overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #262626 1px, transparent 1px), linear-gradient(to bottom, #262626 1px, transparent 1px)",
                  backgroundSize: "20px 20px",
                }}
              />
              <svg
                className="w-full h-full text-foreground"
                viewBox="0 0 400 250"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M 20,40 Q 120,80 200,30 T 380,80"
                  stroke="#262626"
                  strokeWidth="3"
                />
                <path
                  d="M 50,220 Q 150,150 250,220 T 350,180"
                  stroke="#262626"
                  strokeWidth="3"
                />
                <path d="M 120,0 L 180,250" stroke="#262626" strokeWidth="4" />
                <circle cx="200" cy="125" r="44" stroke="#525252" strokeDasharray="4 4" />
                <circle cx="200" cy="125" r="82" stroke="#303030" strokeDasharray="6 6" />
                <circle cx="120" cy="40" r="4" fill="#ffffff" />
                <circle cx="200" cy="125" r="5" fill="#ffffff" />
                <circle cx="320" cy="170" r="4" fill="#ffffff" />
                <circle cx="160" cy="180" r="4" fill="#a3a3a3" />
                <circle cx="280" cy="70" r="4" fill="#a3a3a3" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Garage Toolbox */}
      <section className="border-t border-border bg-secondary/20">
        <div className="container mx-auto px-4 md:px-6 py-14 md:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 border-b border-border pb-6">
            <div className="space-y-1.5">
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-foreground">
                Herramientas Técnicas
              </h2>
              <p className="text-xs sm:text-sm font-mono uppercase tracking-widest text-muted-foreground">
                Utilidades de ingeniería automotriz para calcular y optimizar tu proyecto.
              </p>
            </div>
            <Link
              href="/simulador"
              className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-foreground hover:underline underline-offset-4 shrink-0"
            >
              Abrir Suite Completa <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {TECHNICAL_TOOLS.map((tool) => {
              const Icon = tool.icon
              return (
                <div
                  key={tool.title}
                  className="border border-border bg-card p-6 flex flex-col justify-between gap-6 hover:border-foreground/40 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="w-10 h-10 border border-border bg-secondary/50 flex items-center justify-center text-foreground">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold uppercase tracking-tight text-foreground">
                      {tool.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {tool.description}
                    </p>
                  </div>

                  <Link
                    href={tool.href}
                    className="inline-flex min-h-[44px] items-center justify-between px-4 border border-border bg-secondary/30 hover:bg-primary hover:text-primary-foreground hover:border-primary font-mono text-xs uppercase tracking-widest transition-colors"
                  >
                    <span>{tool.cta}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Promotional Banner */}
      {settings?.bannerIsActive && settings.heroBannerUrl && (
        <section className="container mx-auto px-4 md:px-6 py-12 md:py-16">
          <div className="w-full border border-border overflow-hidden bg-card">
            <div className="aspect-[3/1] md:aspect-[4/1]">
              <img
                src={settings.heroBannerUrl}
                alt="Unknown Club Promoción Especial"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
