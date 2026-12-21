"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ProductCard, ProductType } from "./product-card"

interface FeaturedProductsProps {
  products: ProductType[]
}

const TABS = [
  { id: "all", label: "Todos" },
  { id: "stickers", label: "Stickers" },
  { id: "apparel", label: "Apparel" },
  { id: "accessories", label: "Accesorios" },
]

export function FeaturedProducts({ products }: FeaturedProductsProps) {
  const [activeTab, setActiveTab] = useState("all")

  const filteredProducts =
    activeTab === "all" ? products : products.filter((p) => p.category === activeTab)

  return (
    <div className="space-y-8">
      {/* Category Filter Bar — wraps cleanly on all mobile widths */}
      <div
        role="tablist"
        aria-label="Filtrar productos por categoría"
        className="flex flex-wrap justify-center gap-2 border-b border-border pb-4"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className="relative min-h-[44px] px-4 py-2 font-mono text-xs uppercase tracking-widest transition-colors select-none border border-border"
            >
              {isActive && (
                <motion.div
                  layoutId="activeDropTab"
                  className="absolute inset-0 bg-primary"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span
                className={`relative z-10 ${
                  isActive ? "text-primary-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </span>
            </button>
          )
        })}
      </div>

      {/* Product Grid */}
      <motion.div
        layout
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6"
      >
        <AnimatePresence mode="popLayout">
          {filteredProducts.map((product) => (
            <motion.div
              key={product.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {filteredProducts.length === 0 && (
        <div className="border border-border bg-card p-8 sm:p-12 text-center max-w-xl mx-auto">
          {activeTab === "apparel" ? (
            <>
              <span className="inline-block px-3 py-1 border border-border font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-4">
                Próximo Drop
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight mb-2">
                Colección Apparel
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Streetwear exclusivo y prendas oficiales de Unknown Club disponibles próximamente.
              </p>
            </>
          ) : (
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              No hay lanzamientos activos en esta categoría.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
