import { prisma } from "@/lib/prisma"
import { getStoreSettings } from "@/actions/settings"
import { HomeEditorial } from "@/components/home-editorial"

export const dynamic = "force-dynamic"

export default async function Home() {
  const latestProducts = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    take: 12,
  })

  const allVehicleIds = await prisma.vehicle.findMany({
    select: { id: true },
  })

  const randomIds = allVehicleIds
    .sort(() => 0.5 - Math.random())
    .slice(0, 3)
    .map((v) => v.id)

  const latestVehicles = await prisma.vehicle.findMany({
    where: {
      id: { in: randomIds },
    },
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
  })

  const settings = await getStoreSettings()

  return (
    <HomeEditorial
      latestProducts={latestProducts}
      latestVehicles={latestVehicles}
      bannerIsActive={!!settings?.bannerIsActive}
      heroBannerUrl={settings?.heroBannerUrl || null}
    />
  )
}
