"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Car, Wrench, Package, Users, MapPin, Sparkles } from "lucide-react"

const NAV_ITEMS = [
  { href: "/category/all", match: "/category", label: "Colección", icon: Package },
  { href: "/garage", match: "/garage", label: "Garage", icon: Car },
  { href: "/nosotros", match: "/nosotros", label: "Club", icon: Users },
  { href: "/simulador", match: "/simulador", label: "Herramientas", icon: Wrench },
  { href: "/tuning-ai", match: "/tuning-ai", label: "Tuning IA", icon: Sparkles },
  { href: "/mapa", match: "/mapa", label: "Mapa", icon: MapPin },
]

export function DesktopNavLinks() {
  const pathname = usePathname()

  return (
    <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.14em]">
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.href || (item.match && pathname.startsWith(item.match))
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`relative inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] transition-colors whitespace-nowrap ${
              isActive
                ? "text-foreground font-semibold bg-secondary/80 border border-border"
                : "text-muted-foreground hover:text-foreground border border-transparent hover:border-border/60"
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span>{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

export function MobileNavLinks({
  isAdmin,
  children,
}: {
  isAdmin: boolean
  children?: React.ReactNode
}) {
  const pathname = usePathname()

  return (
    <nav aria-label="Navegación móvil" className="flex flex-col divide-y divide-border">
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.href || (item.match && pathname.startsWith(item.match))
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center justify-between py-4 min-h-[52px] font-display text-xl uppercase tracking-tight transition-colors ${
              isActive ? "text-foreground font-bold" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <span className="flex items-center gap-3">
              <Icon className="w-5 h-5 shrink-0" />
              {item.label}
            </span>
            {isActive && (
              <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 border border-border text-foreground">
                Activo
              </span>
            )}
          </Link>
        )
      })}

      {isAdmin && (
        <Link
          href="/admin"
          className="flex items-center justify-between py-4 min-h-[52px] font-mono text-sm uppercase tracking-widest text-foreground font-semibold"
        >
          Panel Administrador
          <span className="text-xs text-muted-foreground">→</span>
        </Link>
      )}

      {children && <div className="pt-6">{children}</div>}
    </nav>
  )
}
