"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ShoppingBag, Check } from "lucide-react"
import { useCart } from "@/store/cart"
import { useRouter } from "next/navigation"

export type ProductType = {
  id: string
  name: string
  price: number
  category: string
  images: string[]
  stock: number
  specifications?: any
  createdAt?: string | Date
}

export function ProductCard({ product }: { product: ProductType }) {
  const [isHovered, setIsHovered] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [isAdded, setIsAdded] = useState(false)
  const isOutOfStock = product.stock === 0
  const vipDiscount = useCart((state) => state.vipDiscount)
  const addItem = useCart((state) => state.addItem)
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!isAdded) return
    const timer = setTimeout(() => setIsAdded(false), 1800)
    return () => clearTimeout(timer)
  }, [isAdded])

  const hasDiscount = mounted && vipDiscount > 0
  const finalPrice = hasDiscount ? product.price * (1 - vipDiscount / 100) : product.price

  const specs = product.specifications as any
  const variants: string[] | null =
    specs && specs.variants && Array.isArray(specs.variants) && specs.variants.length > 0
      ? specs.variants
      : null
  const imageFit = specs?.imageFit || "contain"
  const alignments = specs?.alignments || []
  const isComingSoon = !!specs?.isComingSoon

  const isLowStock = product.stock > 0 && product.stock <= 2
  const [isRecent, setIsRecent] = useState(false)

  useEffect(() => {
    if (product.createdAt) {
      setIsRecent(Date.now() - new Date(product.createdAt).getTime() < 7 * 24 * 60 * 60 * 1000)
    }
  }, [product.createdAt])

  const handleDirectBuy = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isOutOfStock || isComingSoon) return

    if (variants) {
      router.push(`/product/${product.id}`)
    } else {
      addItem(product)
      setIsAdded(true)
    }
  }

  const safeImages = product.images?.length > 0 ? product.images : ["/placeholder.png"]

  return (
    <article
      className={`group relative flex flex-col border bg-card text-card-foreground transition-colors select-none ${
        isAdded ? "border-emerald-500" : "border-border hover:border-foreground/40"
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      <Link
        href={`/product/${product.id}`}
        className="block overflow-hidden relative aspect-square bg-[#121212] border-b border-border"
      >
        {safeImages.slice(0, 2).map((image: string, index: number) => {
          const align = alignments[index]
          const isActive = index === (isHovered && safeImages.length > 1 ? 1 : 0)
          const objectPosition = align ? `${align.x}% ${align.y}%` : "center"
          const scale = align?.zoom ? align.zoom / 100 : 1

          return (
            <img
              key={`${product.id}-img-${index}`}
              src={image}
              alt={index === 0 ? product.name : `${product.name} vista alternativa`}
              loading="lazy"
              className={`absolute inset-0 w-full h-full transition-opacity duration-500 ${
                imageFit === "cover" ? "object-cover" : "object-contain p-2"
              } ${isActive ? "opacity-100" : "opacity-0"}`}
              style={{
                objectPosition,
                transform: scale !== 1 ? `scale(${scale})` : undefined,
              }}
            />
          )
        })}

        {/* Subtle Watermark */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-10 opacity-[0.035]"
          style={{
            backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" transform="rotate(-25)"><text x="-20" y="100" font-family="sans-serif" font-size="18" fill="white" font-weight="900">UNKNOWN CLUB</text></svg>')`,
            backgroundRepeat: "repeat",
          }}
        />

        {/* Status Badges */}
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1 items-start">
          {isComingSoon && (
            <span className="bg-background/95 text-foreground border border-border text-[10px] font-mono font-semibold px-2 py-0.5 uppercase tracking-widest">
              Pronto
            </span>
          )}
          {!isComingSoon && isOutOfStock && (
            <span className="bg-destructive text-destructive-foreground text-[10px] font-mono font-semibold px-2 py-0.5 uppercase tracking-widest">
              Agotado
            </span>
          )}
          {!isComingSoon && !isOutOfStock && isLowStock && (
            <span className="bg-background/95 text-amber-400 border border-amber-500/40 text-[10px] font-mono font-semibold px-2 py-0.5 uppercase tracking-widest">
              Últimas {product.stock}
            </span>
          )}
          {!isComingSoon && !isOutOfStock && isRecent && (
            <span className="bg-primary text-primary-foreground text-[10px] font-mono font-semibold px-2 py-0.5 uppercase tracking-widest">
              Nuevo Drop
            </span>
          )}
        </div>
      </Link>

      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2">
        <div className="space-y-1">
          <span className="block text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
            {product.category}
          </span>
          <Link href={`/product/${product.id}`} className="block">
            <h3 className="font-display font-semibold text-sm sm:text-base leading-snug line-clamp-1 group-hover:underline underline-offset-4">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex flex-col">
            <span className="font-mono font-semibold text-sm sm:text-base text-foreground tabular-nums">
              ${finalPrice.toLocaleString("es-CL")}
            </span>
            {hasDiscount && (
              <span className="font-mono text-[11px] text-muted-foreground line-through tabular-nums">
                ${product.price.toLocaleString("es-CL")} (-{vipDiscount}%)
              </span>
            )}
          </div>

          {!isOutOfStock && !isComingSoon && (
            <button
              type="button"
              onClick={handleDirectBuy}
              className={`flex h-11 w-11 shrink-0 items-center justify-center border transition-colors ${
                isAdded
                  ? "bg-emerald-600 border-emerald-500 text-white"
                  : "border-border bg-secondary/60 text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary"
              }`}
              aria-label={variants ? `Ver opciones de ${product.name}` : `Añadir ${product.name} al carrito`}
              title={variants ? "Seleccionar opción" : "Añadir al carrito"}
            >
              {isAdded ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
