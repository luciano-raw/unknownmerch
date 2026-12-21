"use client"

import { ProductType } from "./product-card"
import { useCart } from "@/store/cart"
import { ShoppingBag, Check, AlertCircle, Clock } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"

export function AddToCartControls({ product }: { product: ProductType }) {
  const addItem = useCart((state) => state.addItem)
  const router = useRouter()

  const isOutOfStock = product.stock === 0
  const specs = product.specifications as any
  const variants: string[] | null =
    specs && specs.variants && Array.isArray(specs.variants) && specs.variants.length > 0
      ? specs.variants
      : null
  const isComingSoon = !!specs?.isComingSoon

  const [selectedVariant, setSelectedVariant] = useState<string | null>(variants ? null : "")
  const [validationError, setValidationError] = useState<string | null>(null)
  const [isAdded, setIsAdded] = useState(false)

  useEffect(() => {
    if (!isAdded) return
    const timer = setTimeout(() => setIsAdded(false), 2000)
    return () => clearTimeout(timer)
  }, [isAdded])

  if (isComingSoon) {
    return (
      <div className="flex flex-col gap-3 mt-6 bg-card border border-border p-5 select-none">
        <button
          type="button"
          disabled
          className="w-full min-h-[48px] flex items-center justify-center gap-2 bg-secondary border border-border text-muted-foreground font-mono font-semibold cursor-not-allowed uppercase tracking-widest text-xs"
        >
          <Clock className="w-4 h-4" />
          Próximamente disponible
        </button>
        <p className="text-xs font-mono text-muted-foreground text-center leading-relaxed">
          Este artículo forma parte de nuestro próximo drop.
        </p>
      </div>
    )
  }

  if (isOutOfStock) {
    return (
      <div className="flex flex-col gap-3 mt-6 bg-card border border-border p-5 select-none">
        <button
          type="button"
          disabled
          className="w-full min-h-[48px] flex items-center justify-center gap-2 bg-secondary border border-border text-muted-foreground font-mono font-semibold cursor-not-allowed uppercase tracking-widest text-xs"
        >
          Agotado
        </button>
      </div>
    )
  }

  const handleAddToCart = () => {
    if (variants && !selectedVariant) {
      setValidationError("Selecciona una variante u opción antes de añadir al carrito.")
      return
    }
    setValidationError(null)
    addItem(product, selectedVariant || undefined)
    setIsAdded(true)
  }

  const handleBuyNow = () => {
    if (variants && !selectedVariant) {
      setValidationError("Selecciona una variante u opción antes de continuar.")
      return
    }
    setValidationError(null)
    addItem(product, selectedVariant || undefined)
    router.push("/cart")
  }

  return (
    <div className="flex flex-col gap-5 mt-6">
      {variants && (
        <div className="flex flex-col gap-2.5">
          <span className="text-xs font-mono font-semibold uppercase tracking-widest text-muted-foreground">
            Opciones disponibles
          </span>
          <div className="flex flex-wrap gap-2">
            {variants.map((v: string) => {
              const isSelected = selectedVariant === v
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => {
                    setSelectedVariant(v)
                    setValidationError(null)
                  }}
                  aria-pressed={isSelected}
                  className={`min-h-[44px] px-4 py-2 text-xs font-mono font-semibold uppercase tracking-wider border transition-colors ${
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:border-foreground/50"
                  }`}
                >
                  {v}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {validationError && (
        <div
          role="alert"
          className="flex items-center gap-2 border border-destructive/50 bg-destructive/10 text-destructive px-3.5 py-2.5 text-xs font-mono"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={handleAddToCart}
          className={`flex-1 min-h-[48px] px-5 flex items-center justify-center gap-2 border font-mono text-xs uppercase tracking-widest font-semibold transition-colors ${
            isAdded
              ? "border-emerald-500 bg-emerald-600 text-white"
              : "border-foreground bg-transparent text-foreground hover:bg-secondary"
          }`}
        >
          {isAdded ? (
            <>
              <Check className="w-4 h-4" />
              Añadido al carrito
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" />
              Añadir al carrito
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          className="flex-1 min-h-[48px] px-5 flex items-center justify-center bg-primary text-primary-foreground font-mono text-xs uppercase tracking-widest font-semibold hover:bg-primary/90 transition-colors"
        >
          Comprar ahora
        </button>
      </div>
    </div>
  )
}
