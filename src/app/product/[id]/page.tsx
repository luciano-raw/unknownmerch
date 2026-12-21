import { AddToCartControls } from "@/components/add-to-cart-button"
import { ProductGallery } from "@/components/product-gallery"
import { ShareProduct } from "@/components/share-product"
import { ProductSchema } from "@/components/json-ld"
import { prisma } from "@/lib/prisma"
import { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Truck, Store, Package } from "lucide-react"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const product = await prisma.product.findUnique({ where: { id } })

  if (!product) return {}

  const title = `${product.name} | Unknown Club`
  const description = `${product.description.substring(0, 120)}... Exclusive minimalist merch from Unknown Club. Chile.`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: product.images.length > 0 ? [product.images[0]] : [],
    },
    alternates: {
      canonical: `https://www.unknownclub.store/product/${id}`,
    },
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const product = await prisma.product.findUnique({
    where: { id },
  })

  if (!product) {
    notFound()
  }

  return (
    <main className="flex-1 py-8 md:py-14">
      <div className="container mx-auto px-4 md:px-6 max-w-6xl">
        <div className="mb-6">
          <Link
            href={`/category/${product.category || "all"}`}
            className="inline-flex min-h-[44px] items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Volver a {product.category}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14 items-start">
          {/* Gallery */}
          <div className="w-full">
            <ProductGallery
              images={product.images}
              productName={product.name}
              imageFit={(product.specifications as any)?.imageFit || "contain"}
              alignments={(product.specifications as any)?.alignments}
            />
          </div>

          {/* Product Info */}
          <div className="flex flex-col justify-start">
            <div className="space-y-2 border-b border-border pb-6">
              <span className="inline-block font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                {product.category.replace("_", " ")}
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-foreground">
                {product.name}
              </h1>
              <div className="flex items-baseline justify-between gap-4 pt-1">
                <p className="font-mono text-2xl sm:text-3xl font-semibold text-foreground tabular-nums">
                  ${product.price.toLocaleString("es-CL")}
                </p>
                {product.stock > 0 && product.stock <= 5 && (
                  <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground tabular-nums">
                    {product.stock} disponibles
                  </span>
                )}
              </div>
            </div>

            <div className="py-6 border-b border-border space-y-3">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Detalles del producto
              </h2>
              <div className="text-foreground/90 text-sm sm:text-base leading-relaxed whitespace-pre-wrap max-w-prose">
                {product.description}
              </div>
            </div>

            <AddToCartControls product={product} />

            <div className="mt-4">
              <ShareProduct productName={product.name} productId={product.id} />
            </div>

            <div className="mt-8 pt-6 border-t border-border space-y-4">
              {product.shippingDetails && (
                <div className="p-4 bg-card border border-border space-y-3">
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Envío y retiro
                  </h3>
                  {(() => {
                    try {
                      const data = JSON.parse(product.shippingDetails)
                      return (
                        <div className="text-sm text-foreground/90 space-y-2.5">
                          {data.type === "solo_envio" && (
                            <p className="flex items-center gap-2">
                              <Package className="w-4 h-4 shrink-0" />
                              <span>Solo envío a domicilio / agencia</span>
                            </p>
                          )}
                          {data.type === "solo_retiro" && (
                            <p className="flex items-center gap-2">
                              <Store className="w-4 h-4 shrink-0" />
                              <span>Solo retiro presencial</span>
                            </p>
                          )}
                          {data.type === "envio_y_retiro" && (
                            <p className="flex items-center gap-2">
                              <Truck className="w-4 h-4 shrink-0" />
                              <span>Envíos a todo Chile y retiro local</span>
                            </p>
                          )}

                          {data.locations && data.locations.length > 0 && (
                            <div className="pt-2 border-t border-border">
                              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground block mb-2">
                                Puntos de retiro disponibles
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {data.locations.map((loc: string) => (
                                  <span
                                    key={loc}
                                    className="px-2.5 py-1 border border-border bg-secondary/50 font-mono text-xs uppercase tracking-wider text-foreground"
                                  >
                                    {loc}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    } catch {
                      return <p className="text-sm text-foreground/80">{product.shippingDetails}</p>
                    }
                  })()}
                </div>
              )}

              <div className="flex justify-between text-xs font-mono uppercase tracking-wider py-1">
                <span className="text-muted-foreground">Despacho</span>
                <span className="text-foreground">Por coordinar</span>
              </div>
              <div className="flex justify-between text-xs font-mono uppercase tracking-wider py-1">
                <span className="text-muted-foreground">Categoría</span>
                <span className="text-foreground">{product.category.replace("_", " ")}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ProductSchema product={product} />
    </main>
  )
}
