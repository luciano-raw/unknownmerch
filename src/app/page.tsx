import { prisma } from "@/lib/prisma"
import { getStoreSettings } from "@/actions/settings"
import { HomeEditorial } from "@/components/home-editorial"

export const dynamic = "force-dynamic"

export default async function Home() {
  const [
    accessoriesProducts,
    stickersProducts,
    apparelProducts,
    clubVehicles,
    communityVehicles,
    settings,
  ] = await Promise.all([
    prisma.product.findMany({
      where: { category: "accessories" },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    prisma.product.findMany({
      where: { category: "stickers" },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    prisma.product.findMany({
      where: { category: "apparel" },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    prisma.vehicle.findMany({
      where: { status: "Club Member" },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        brand: true,
        model: true,
        year: true,
        suspension: true,
        status: true,
        images: true,
        imagePosition: true,
        description: true,
      },
    }),
    prisma.vehicle.findMany({
      where: { status: "Community" },
      orderBy: { createdAt: "desc" },
      take: 3,
      select: {
        id: true,
        brand: true,
        model: true,
        year: true,
        suspension: true,
        status: true,
        images: true,
        imagePosition: true,
        description: true,
      },
    }),
    getStoreSettings(),
  ])

  return (
    <HomeEditorial
      accessoriesProducts={accessoriesProducts}
      stickersProducts={stickersProducts}
      apparelProducts={apparelProducts}
      clubVehicles={clubVehicles}
      communityVehicles={communityVehicles}
      bannerIsActive={!!settings?.bannerIsActive}
      heroBannerUrl={settings?.heroBannerUrl || null}
    />
  )
}
