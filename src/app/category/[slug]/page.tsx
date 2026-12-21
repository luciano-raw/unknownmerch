import Link from "next/link"
import { ProductCard } from "@/components/product-card"
import { prisma } from "@/lib/prisma"
import type { Metadata } from "next"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  let title = "Categoría"
  let description = "Colección oficial de productos minimalistas de Unknown Club."
  let keywords = ["unknown club", "stance", "tuning"]

  if (slug === "all") {
    title = "Colección Completa de Ropa y Accesorios Tuning"
    description =
      "Descubre nuestra colección completa de streetwear, stickers, llaveros y accesorios para vehículos con estética minimalista de Unknown Club."
    keywords = ["ropa tuning", "accesorios autos tuning", "streetwear stance", "stickers autos chile"]
  } else if (slug === "stickers") {
    title = "Stickers & Banners Tuning para Autos"
    description =
      "Stickers premium resistentes al agua y a la intemperie para personalizar tu auto stance o tuning. Diseños exclusivos de Unknown Club."
    keywords = ["stickers tuning", "stickers autos", "banners para parabrisas", "calcomanias tuning"]
  } else if (slug === "apparel") {
    title = "Streetwear y Ropa Tuning Exclusiva"
    description =
      "Poleras, polerones y streetwear de alta calidad con diseños minimalistas para amantes de los autos y la cultura tuning / stance."
    keywords = ["ropa tuning", "poleras de autos", "polerones tuning", "streetwear tuerca chile"]
  } else if (slug === "accessories") {
    title = "Accesorios para Autos y Decoración Tuning"
    description =
      "Llaveros, pomos de cambio, aromatizantes y accesorios de personalización con estética minimalista para tu vehículo."
    keywords = ["accesorios tuning chile", "llaveros de autos", "pomos de cambio stance", "aromatizantes autos"]
  }

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: `https://www.unknownclub.store/category/${slug}`,
    },
  }
}

const CATEGORY_TABS = [
  { id: "all", label: "Todos", href: "/category/all" },
  { id: "stickers", label: "Stickers", href: "/category/stickers" },
  { id: "apparel", label: "Apparel", href: "/category/apparel" },
  { id: "accessories", label: "Accesorios", href: "/category/accessories" },
]

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  let title = "Categoría"
  let description = "Explora nuestros lanzamientos."

  if (slug === "all") {
    title = "Todos los Productos"
    description = "Colección completa de streetwear, stickers y accesorios."
  } else if (slug === "stickers") {
    title = "Stickers & Banners"
    description = "Vinilo de alta resistencia para exterior y parabrisas."
  } else if (slug === "apparel") {
    title = "Apparel"
    description = "Streetwear limitado enfocado en cultura automotriz."
  } else if (slug === "accessories") {
    title = "Accesorios"
    description = "Llaveros, pomos, aromatizantes y complementos de cabina."
  }

  const products = await prisma.product.findMany({
    where: slug === "all" ? {} : { category: slug },
    orderBy: { createdAt: "desc" },
  })

  return (
    <main className="flex-1 py-10 md:py-14">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6 mb-6">
          <div className="space-y-1.5">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight uppercase text-foreground">
              {title}
            </h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground tabular-nums">
            {products.length} {products.length === 1 ? "producto" : "productos"}
          </span>
        </div>

        {/* Category Tabs Sub-navigation */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORY_TABS.map((tab) => {
            const isActive = slug === tab.id
            return (
              <Link
                key={tab.id}
                href={tab.href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex items-center justify-center min-h-[44px] px-4 py-2 text-xs font-mono tracking-widest uppercase border transition-colors select-none ${
                  isActive
                    ? "bg-primary border-primary text-primary-foreground font-semibold"
                    : "border-border bg-card hover:border-foreground/40 text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </Link>
            )
          })}
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : slug === "apparel" ? (
          <div className="text-center py-14 sm:py-20 bg-card border border-border max-w-xl mx-auto px-6">
            <span className="inline-block px-3 py-1 border border-border text-foreground font-mono text-[10px] font-semibold uppercase tracking-widest mb-4">
              Próximo Drop
            </span>
            <h2 className="font-display text-xl md:text-2xl font-bold uppercase tracking-tight mb-3">
              Colección Apparel
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
              Streetwear exclusivo y prendas oficiales de Unknown Club disponibles próximamente.
            </p>
          </div>
        ) : (
          <div className="text-center py-16 border border-border bg-card text-muted-foreground font-mono text-xs uppercase tracking-widest">
            No se encontraron productos en esta categoría.
          </div>
        )}
      </div>
    </main>
  )
}
