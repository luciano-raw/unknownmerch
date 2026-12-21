"use client"

import Link from "next/link"
import { ShoppingBag } from "lucide-react"
import { useCart } from "@/store/cart"
import { useEffect, useState } from "react"

export function CartIcon() {
  const [mounted, setMounted] = useState(false)
  const itemsCount = useCart((state) =>
    state.items.reduce((acc, item) => acc + item.quantity, 0)
  )

  useEffect(() => setMounted(true), [])

  return (
    <Link
      href="/cart"
      aria-label={`Carrito de compras${mounted && itemsCount > 0 ? `, ${itemsCount} artículos` : ""}`}
      className="flex h-11 w-11 items-center justify-center hover:bg-secondary border border-transparent hover:border-border transition-colors relative"
    >
      <ShoppingBag className="h-5 w-5" />
      {mounted && itemsCount > 0 && (
        <span className="absolute top-1.5 right-1.5 flex h-4 min-w-[16px] px-1 items-center justify-center bg-primary text-[10px] font-mono font-bold text-primary-foreground tabular-nums">
          {itemsCount}
        </span>
      )}
    </Link>
  )
}
