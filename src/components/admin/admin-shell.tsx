"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  ClipboardList,
  Car,
  MapPin,
  BarChart3,
  Users,
  Settings,
  ArrowLeft,
} from "lucide-react"

const ADMIN_NAV = [
  { href: "/admin", label: "Resumen", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Productos", icon: Package },
  { href: "/admin/orders", label: "Pedidos", icon: ShoppingBag },
  { href: "/admin/inventory", label: "Inventario", icon: ClipboardList },
  { href: "/admin/garage", label: "Garage", icon: Car },
  { href: "/admin/map", label: "Mapa", icon: MapPin },
  { href: "/admin/stats", label: "Estadísticas", icon: BarChart3 },
  { href: "/admin/users", label: "Usuarios", icon: Users },
  { href: "/admin/settings", label: "Configuración", icon: Settings },
]

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="flex-1 flex flex-col lg:flex-row bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col border-r border-border bg-card shrink-0">
        <div className="p-5 border-b border-border">
          <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Consola Operativa
          </span>
          <span className="font-display text-lg font-bold uppercase tracking-tight text-foreground">
            Unknown Admin
          </span>
        </div>

        <nav aria-label="Navegación administrativa" className="flex-1 p-3 space-y-1">
          {ADMIN_NAV.map((item) => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href)
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 px-3 min-h-[42px] text-xs font-mono uppercase tracking-wider transition-colors border ${
                  isActive
                    ? "bg-primary text-primary-foreground border-primary font-semibold"
                    : "text-muted-foreground border-transparent hover:text-foreground hover:bg-secondary/60"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="p-3 border-t border-border">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 min-h-[42px] text-xs font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Tienda</span>
          </Link>
        </div>
      </aside>

      {/* Mobile Horizontal Admin Sub-nav */}
      <div className="lg:hidden border-b border-border bg-card sticky top-16 z-30">
        <div className="flex items-center gap-1.5 overflow-x-auto px-4 py-2.5">
          {ADMIN_NAV.map((item) => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href)
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 px-3 min-h-[40px] shrink-0 text-[11px] font-mono uppercase tracking-wider border transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground border-primary font-semibold"
                    : "bg-background text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  )
}
