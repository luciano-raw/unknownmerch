"use client"

import { useCart } from "@/store/cart"
import { Minus, Plus, Trash2, AlertCircle, MessageCircle, ShoppingBag } from "lucide-react"
import Link from "next/link"
import { generateWhatsAppLink } from "@/lib/whatsapp"
import { useState, useEffect } from "react"

export default function CartPage() {
  const { items, updateQuantity, removeItem, totalPrice, clearCart, vipDiscount } = useCart()
  const [name, setName] = useState("")
  const [mounted, setMounted] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => setMounted(true), [])

  const total = totalPrice()
  const rawTotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0)

  const handleCheckout = async () => {
    if (!name.trim()) {
      setErrorMsg("Ingresa tu nombre para continuar con el pedido.")
      return
    }

    setErrorMsg(null)
    setIsProcessing(true)
    try {
      const { getStoreSettings } = await import("@/actions/settings")
      const settings = await getStoreSettings()

      const orderItems = items.map((item) => {
        const finalPrice = vipDiscount > 0 ? item.price * (1 - vipDiscount / 100) : item.price
        return {
          productId: item.id,
          quantity: item.quantity,
          price: finalPrice,
          selectedVariant: item.selectedVariant,
        }
      })

      const { createOrder } = await import("@/actions/orders")
      const orderRes = await createOrder({
        customerName: name.trim(),
        total: total,
        items: orderItems,
      })

      if (!orderRes.success) {
        setErrorMsg(`Error al registrar el pedido: ${orderRes.error}`)
        return
      }

      const whatsappUrl = generateWhatsAppLink(items, name, vipDiscount, settings.whatsappNumber)
      const newWindow = window.open(whatsappUrl, "_blank")
      if (!newWindow || newWindow.closed || typeof newWindow.closed === "undefined") {
        window.location.href = whatsappUrl
      }
      clearCart()
    } catch {
      setErrorMsg("Error al procesar el pedido. Intenta nuevamente.")
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <main className="flex-1 container mx-auto px-4 md:px-6 py-10 md:py-14 max-w-5xl">
      <div className="border-b border-border pb-6 mb-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-foreground">
            Tu Carrito
          </h1>
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground mt-1">
            Coordinación directa vía WhatsApp
          </p>
        </div>
        {mounted && items.length > 0 && (
          <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground tabular-nums">
            {items.reduce((acc, i) => acc + i.quantity, 0)} artículos
          </span>
        )}
      </div>

      {!mounted || items.length === 0 ? (
        <div className="border border-border bg-card py-16 px-6 text-center max-w-lg mx-auto space-y-5">
          <div className="w-12 h-12 border border-border bg-secondary/40 mx-auto flex items-center justify-center text-muted-foreground">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-bold uppercase tracking-tight">
              Tu carrito está vacío
            </h2>
            <p className="text-sm text-muted-foreground">
              Explora los drops disponibles y añade artículos para iniciar tu pedido.
            </p>
          </div>
          <Link
            href="/category/all"
            className="inline-flex min-h-[48px] items-center justify-center px-6 bg-primary text-primary-foreground font-mono text-xs uppercase tracking-widest font-semibold hover:bg-primary/90 transition-colors"
          >
            Explorar Colección
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => {
              const itemKey = item.cartItemId || item.id
              const unitPrice =
                mounted && vipDiscount > 0 ? item.price * (1 - vipDiscount / 100) : item.price

              return (
                <div
                  key={itemKey}
                  className="flex flex-col sm:flex-row gap-4 border border-border p-4 bg-card"
                >
                  <div className="flex gap-4 flex-1 min-w-0">
                    <div className="w-20 h-20 bg-[#121212] border border-border overflow-hidden shrink-0">
                      <img
                        src={item.images[0] || "/placeholder.png"}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <Link
                        href={`/product/${item.id}`}
                        className="font-display font-semibold text-base line-clamp-1 hover:underline underline-offset-4"
                      >
                        {item.name}
                      </Link>
                      {item.selectedVariant && (
                        <span className="inline-block font-mono text-[10px] uppercase tracking-widest text-muted-foreground border border-border px-2 py-0.5">
                          {item.selectedVariant}
                        </span>
                      )}
                      <div className="pt-1 flex items-baseline gap-2">
                        <span className="font-mono font-semibold text-sm text-foreground tabular-nums">
                          ${unitPrice.toLocaleString("es-CL")}
                        </span>
                        {mounted && vipDiscount > 0 && (
                          <span className="font-mono text-xs text-muted-foreground line-through tabular-nums">
                            ${item.price.toLocaleString("es-CL")}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-border">
                    <div className="flex items-center border border-border">
                      <button
                        type="button"
                        onClick={() => updateQuantity(itemKey, item.quantity - 1)}
                        aria-label={`Disminuir cantidad de ${item.name}`}
                        className="h-11 w-11 flex items-center justify-center hover:bg-secondary transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-10 text-center font-mono text-sm tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(itemKey, item.quantity + 1)}
                        aria-label={`Aumentar cantidad de ${item.name}`}
                        className="h-11 w-11 flex items-center justify-center hover:bg-secondary transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(itemKey)}
                      aria-label={`Eliminar ${item.name} del carrito`}
                      className="h-11 w-11 flex items-center justify-center border border-border text-muted-foreground hover:text-destructive hover:border-destructive/50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Order Summary */}
          <div className="border border-border p-6 bg-card h-fit lg:sticky lg:top-24 space-y-5">
            <h2 className="font-display text-xl font-bold uppercase tracking-tight">
              Resumen del Pedido
            </h2>

            <div className="space-y-2.5 text-sm border-b border-border pb-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-mono tabular-nums">
                  ${rawTotal.toLocaleString("es-CL")}
                </span>
              </div>
              {vipDiscount > 0 && (
                <div className="flex justify-between text-emerald-500 font-medium">
                  <span>Descuento VIP ({vipDiscount}%)</span>
                  <span className="font-mono tabular-nums">
                    -${(rawTotal * (vipDiscount / 100)).toLocaleString("es-CL")}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Envío</span>
                <span className="font-mono text-xs uppercase tracking-wider">Por acordar</span>
              </div>
            </div>

            <div className="flex justify-between items-baseline">
              <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                Total
              </span>
              <span className="font-mono text-2xl font-bold text-foreground tabular-nums">
                ${total.toLocaleString("es-CL")}
              </span>
            </div>

            <div className="space-y-3 pt-1">
              <div>
                <label
                  htmlFor="customerName"
                  className="block font-mono text-xs uppercase tracking-widest text-muted-foreground mb-1.5"
                >
                  Tu Nombre
                </label>
                <input
                  id="customerName"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    if (errorMsg) setErrorMsg(null)
                  }}
                  placeholder="Ej. Matías Rojas"
                  className="w-full min-h-[44px] border border-input bg-background px-3.5 py-2 text-sm focus:outline-none focus:border-foreground"
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-center gap-2 border border-destructive/50 bg-destructive/10 text-destructive px-3 py-2 text-xs font-mono"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleCheckout}
                disabled={isProcessing}
                className="w-full min-h-[48px] bg-[#25D366] hover:bg-[#1fb858] text-black font-mono text-xs uppercase tracking-widest font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <MessageCircle className="w-4 h-4" />
                {isProcessing ? "Procesando..." : "Continuar por WhatsApp"}
              </button>
              <p className="text-[11px] font-mono text-center text-muted-foreground leading-relaxed">
                Serás redirigido a WhatsApp para coordinar el pago y despacho.
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
