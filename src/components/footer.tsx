import Link from "next/link"
import { ArrowUpRight, MapPin } from "lucide-react"

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-border bg-background text-foreground mt-auto">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-block">
              <span className="font-display text-xl font-bold tracking-tight uppercase text-foreground">
                UNKNOWN CLUB
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
              Cultura automotriz stance, streetwear de edición limitada y herramientas técnicas diseñadas para entusiastas del motor en Chile.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://instagram.com/unknownclub.cl"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 px-4 border border-border text-xs font-mono uppercase tracking-widest text-foreground hover:bg-foreground hover:text-background transition-colors"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                <span>@unknownclub.cl</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
              Plataforma
            </h3>
            <ul className="space-y-1 text-sm">
              <li>
                <Link href="/category/all" className="inline-flex min-h-[40px] items-center text-foreground/85 hover:text-foreground transition-colors">
                  Tienda &amp; Drops
                </Link>
              </li>
              <li>
                <Link href="/garage" className="inline-flex min-h-[40px] items-center text-foreground/85 hover:text-foreground transition-colors">
                  Garage del Club
                </Link>
              </li>
              <li>
                <Link href="/simulador" className="inline-flex min-h-[40px] items-center text-foreground/85 hover:text-foreground transition-colors">
                  Herramientas Técnicas
                </Link>
              </li>
              <li>
                <Link href="/mapa" className="inline-flex min-h-[40px] items-center text-foreground/85 hover:text-foreground transition-colors">
                  Mapa Comunidad
                </Link>
              </li>
              <li>
                <Link href="/tuning-ai" className="inline-flex min-h-[40px] items-center text-foreground/85 hover:text-foreground transition-colors">
                  Tuning IA
                </Link>
              </li>
            </ul>
          </div>

          {/* Club & Logistics */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
              Logística &amp; Club
            </h3>
            <ul className="space-y-1 text-sm">
              <li>
                <Link href="/nosotros" className="inline-flex min-h-[40px] items-center text-foreground/85 hover:text-foreground transition-colors">
                  Sobre Unknown Club
                </Link>
              </li>
              <li>
                <Link href="/cart" className="inline-flex min-h-[40px] items-center text-foreground/85 hover:text-foreground transition-colors">
                  Carrito de Compras
                </Link>
              </li>
            </ul>
            <div className="pt-2 flex items-start gap-2 text-xs font-mono text-muted-foreground">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Bases en Talca &amp; Linares — Envíos a todo Chile</span>
            </div>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-border flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="block font-display text-4xl sm:text-5xl font-bold uppercase tracking-[-0.04em] text-foreground leading-none">
              UNKNOWN CLUB
            </span>
            <span className="block text-xs font-mono text-muted-foreground pt-2">
              &copy; {year} UNKNOWN CLUB. TODOS LOS DERECHOS RESERVADOS.
            </span>
          </div>
          <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
            STANCE &amp; STREETWEAR CULTURE
          </span>
        </div>
      </div>
    </footer>
  )
}
