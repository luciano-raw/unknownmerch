import { Truck, MapPin } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Nosotros, Filosofía y Envíos a todo Chile",
  description:
    "Conoce la esencia, historia y valores detrás de Unknown Club. Realizamos envíos de ropa y accesorios tuning a todo Chile, con bases en Talca y Linares.",
  keywords: [
    "sobre unknown club",
    "envios tuning chile",
    "tienda stance talca linares",
    "merch autos chile",
    "stance club chile",
    "streetwear tuerca chile",
  ],
  alternates: {
    canonical: "https://www.unknownclub.store/nosotros",
  },
}

const PRINCIPLES = [
  {
    code: "01",
    title: "Minimalismo Radical",
    description: "Solo lo esencial. Gráfica contenida, contraste limpio y cero ruido visual.",
  },
  {
    code: "02",
    title: "Cultura sobre Comercio",
    description: "Construido desde la escena stance y el taller, por y para entusiastas reales.",
  },
  {
    code: "03",
    title: "Calidad Técnica",
    description: "Textiles, vinilos y piezas seleccionadas para resistir uso diario e intemperie.",
  },
]

export default function NosotrosPage() {
  return (
    <main className="flex-1 flex flex-col">
      {/* Editorial Header */}
      <section className="w-full py-16 md:py-24 bg-background border-b border-border">
        <div className="container px-4 md:px-6 mx-auto max-w-5xl">
          <div className="space-y-4">
            <span className="inline-block font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Manifiesto del Club
            </span>
            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight uppercase text-foreground">
              Unknown Club
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground font-mono uppercase tracking-[0.14em] max-w-2xl">
              Estética minimalista y cultura stance para entusiastas del motor.
            </p>
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="py-14 md:py-20 bg-background border-b border-border">
        <div className="container px-4 md:px-6 mx-auto max-w-5xl">
          <div className="grid md:grid-cols-2 gap-10 lg:gap-14 items-start">
            <div className="space-y-5">
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-foreground">
                Nuestra Esencia
              </h2>
              <div className="space-y-4 text-muted-foreground text-base leading-relaxed max-w-prose">
                <p>
                  Unknown Club no es solo una marca de ropa; es un movimiento que celebra la simplicidad y la pasión automotriz. Creemos que un buen proyecto no necesita gritar para ser respetado.
                </p>
                <p>
                  Cada pieza de nuestra colección se diseña bajo una paleta monocromática que refleja la precisión técnica del fitment, la sobriedad nocturna y el carácter independiente de nuestra comunidad.
                </p>
              </div>
            </div>

            <div className="bg-card p-6 sm:p-8 border border-border space-y-6">
              <h3 className="font-display text-xl font-bold uppercase tracking-tight text-foreground">
                Filosofía Unknown
              </h3>
              <ul className="divide-y divide-border">
                {PRINCIPLES.map((item) => (
                  <li key={item.code} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                    <span className="font-mono text-xs text-muted-foreground pt-0.5 tabular-nums">
                      {item.code}
                    </span>
                    <div className="space-y-1">
                      <p className="font-display font-semibold text-sm uppercase tracking-wide text-foreground">
                        {item.title}
                      </p>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Logistics & Shipping */}
      <section className="py-14 md:py-20 bg-secondary/20">
        <div className="container px-4 md:px-6 mx-auto max-w-5xl">
          <div className="mb-10 space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground uppercase">
              Logística &amp; Despachos
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
              Despachamos desde el Maule hacia todo el país, con coordinación directa y puntos de entrega presencial.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-card border border-border p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="h-11 w-11 border border-border bg-secondary/50 flex items-center justify-center text-foreground">
                  <MapPin className="h-5 w-5" />
                </div>
                <h3 className="font-display text-xl font-bold uppercase tracking-tight">
                  Puntos de Encuentro
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Bases estratégicas para entregas presenciales y coordinación directa:
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="border border-border px-4 py-2 font-mono text-xs uppercase tracking-widest text-foreground">
                  Talca
                </span>
                <span className="border border-border px-4 py-2 font-mono text-xs uppercase tracking-widest text-foreground">
                  Linares
                </span>
              </div>
            </div>

            <div className="bg-card border border-border p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="h-11 w-11 border border-border bg-secondary/50 flex items-center justify-center text-foreground">
                  <Truck className="h-5 w-5" />
                </div>
                <h3 className="font-display text-xl font-bold uppercase tracking-tight">
                  Envíos Nacionales
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Despachos a todo Chile mediante agencias con seguimiento en tiempo real.
                </p>
              </div>
              <p className="font-mono text-xs text-muted-foreground uppercase tracking-widest">
                Cobertura nacional · Trackeo disponible
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
