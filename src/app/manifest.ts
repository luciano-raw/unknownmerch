import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Unknown Club",
    short_name: "Unknown",
    description:
      "Cultura automotriz stance, streetwear de edición limitada, Garage y consola administrativa.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#080808",
    theme_color: "#080808",
    orientation: "portrait",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Panel Admin",
        short_name: "Admin",
        description: "Abrir consola administrativa de Unknown Club",
        url: "/admin",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Nuevo Producto",
        short_name: "Producto",
        description: "Subir nuevo producto y fotos al catálogo",
        url: "/admin/products/new",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Registrar Auto",
        short_name: "Garage+",
        description: "Subir vehículo al Garage del Club",
        url: "/admin/garage/new",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Pedidos",
        short_name: "Pedidos",
        description: "Revisar tickets de pedidos",
        url: "/admin/orders",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
  }
}
