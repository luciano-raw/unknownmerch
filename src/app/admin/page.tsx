import {
  Package,
  Users,
  Settings,
  ClipboardList,
  Car,
  BarChart3,
  MapPin,
  ShoppingBag,
  ArrowUpRight,
} from "lucide-react"
import Link from "next/link"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

const MODULES = [
  {
    href: "/admin/products",
    title: "Productos",
    description: "Catálogo de stickers, apparel y accesorios. Precios, variantes e imágenes.",
    cta: "Gestionar productos",
    icon: Package,
  },
  {
    href: "/admin/orders",
    title: "Pedidos (Tickets)",
    description: "Aprueba o rechaza tickets enviados por WhatsApp y rebaja inventario.",
    cta: "Revisar pedidos",
    icon: ShoppingBag,
  },
  {
    href: "/admin/inventory",
    title: "Inventario",
    description: "Controla existencias, detecta stock crítico y actualiza bodega.",
    cta: "Abrir bodega",
    icon: ClipboardList,
  },
  {
    href: "/admin/garage",
    title: "Garage",
    description: "Administra vehículos de miembros del club y comunidad.",
    cta: "Gestionar autos",
    icon: Car,
  },
  {
    href: "/admin/map",
    title: "Mapa",
    description: "Configura áreas de circulación de miembros en el mapa interactivo.",
    cta: "Gestionar mapa",
    icon: MapPin,
  },
  {
    href: "/admin/stats",
    title: "Estadísticas",
    description: "Analiza visitas, conversiones y registro de auditoría administrativa.",
    cta: "Ver métricas",
    icon: BarChart3,
  },
  {
    href: "/admin/users",
    title: "Usuarios",
    description: "Clientes registrados, roles de administrador y descuentos VIP.",
    cta: "Gestionar usuarios",
    icon: Users,
  },
  {
    href: "/admin/settings",
    title: "Configuración",
    description: "Avisos globales, banner promocional, color de mapa y WhatsApp.",
    cta: "Ver ajustes",
    icon: Settings,
  },
]

export default async function AdminDashboardPage() {
  const [productCount, lowStockCount, pendingOrdersCount, vehicleCount] =
    await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { stock: { lte: 2 } } }),
      prisma.order.count({ where: { status: "pending" } }),
      prisma.vehicle.count(),
    ])

  const kpis = [
    {
      label: "Productos",
      value: productCount,
      href: "/admin/products",
      note: "en catálogo",
    },
    {
      label: "Stock Crítico",
      value: lowStockCount,
      href: "/admin/inventory",
      note: "≤ 2 unidades",
    },
    {
      label: "Tickets Pendientes",
      value: pendingOrdersCount,
      href: "/admin/orders",
      note: "por aprobar",
    },
    {
      label: "Garage",
      value: vehicleCount,
      href: "/admin/garage",
      note: "vehículos",
    },
  ]

  return (
    <main className="p-4 sm:p-6 lg:p-8 max-w-6xl">
      <div className="border-b border-border pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Panel Operativo
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-foreground mt-1">
            Resumen de Administración
          </h1>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex min-h-[44px] items-center justify-center px-5 bg-primary text-primary-foreground font-mono text-xs uppercase tracking-widest font-semibold hover:bg-primary/90 transition-colors"
        >
          Nuevo Producto
        </Link>
      </div>

      {/* Live KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
        {kpis.map((kpi) => (
          <Link
            key={kpi.label}
            href={kpi.href}
            className="border border-border bg-card p-4 sm:p-5 hover:border-foreground/50 transition-colors flex flex-col justify-between gap-2"
          >
            <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              {kpi.label}
            </span>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-3xl font-bold text-foreground tabular-nums">
                {kpi.value}
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {kpi.note}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Modules Directory */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MODULES.map((mod) => {
          const Icon = mod.icon
          return (
            <Link
              key={mod.href}
              href={mod.href}
              className="group border border-border bg-card p-5 hover:border-foreground/50 transition-colors flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-4 min-w-0">
                <div className="w-10 h-10 border border-border bg-secondary/50 flex items-center justify-center text-foreground shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-1 min-w-0">
                  <h2 className="font-display text-base font-bold uppercase tracking-tight text-foreground group-hover:underline underline-offset-4">
                    {mod.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {mod.description}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground shrink-0 mt-1 transition-colors" />
            </Link>
          )
        })}
      </div>
    </main>
  )
}
