import Link from "next/link"
import { Car } from "lucide-react"
import { ThemeToggle } from "./theme-toggle"
import { CartIcon } from "./cart-icon"
import { MobileMenu } from "./mobile-menu"
import { DesktopAuth, MobileAuth } from "./header-auth"
import { DesktopNavLinks, MobileNavLinks } from "./nav-links"
import { auth, currentUser } from "@clerk/nextjs/server"
import { getStoreSettings } from "@/actions/settings"

export async function Header() {
  const { userId } = await auth()
  const user = await currentUser()
  const settings = await getStoreSettings()
  const role = user?.publicMetadata?.role as string | undefined
  const isAdmin =
    user?.primaryEmailAddress?.emailAddress === "luciano.raw04@gmail.com" || role === "admin"

  return (
    <>
      {settings?.storeNotice && (
        <div className="w-full bg-primary text-primary-foreground py-2 px-4 text-center font-mono text-[11px] uppercase tracking-[0.14em] leading-tight border-b border-border">
          {settings.storeNotice}
        </div>
      )}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6 gap-4">
          <div className="flex items-center gap-6 xl:gap-8 min-w-0">
            <Link
              href="/"
              className="flex items-center shrink-0 min-h-[44px] whitespace-nowrap"
              aria-label="Unknown Club Inicio"
            >
              <span className="font-display text-lg md:text-xl font-bold tracking-tight uppercase text-foreground">
                UNKNOWN<span className="text-muted-foreground font-normal ml-1">CLUB</span>
              </span>
            </Link>

            <DesktopNavLinks />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden lg:flex items-center gap-3">
              {isAdmin && (
                <Link
                  href="/admin"
                  className="inline-flex items-center min-h-[40px] px-3 border border-border text-[11px] font-mono uppercase tracking-[0.14em] text-foreground hover:bg-foreground hover:text-background transition-colors whitespace-nowrap"
                >
                  Admin
                </Link>
              )}
              <DesktopAuth userId={userId} />
            </div>

            <Link
              href="/garage"
              className="lg:hidden flex h-11 w-11 items-center justify-center text-foreground hover:bg-secondary transition-colors border border-transparent hover:border-border"
              aria-label="Ir al Garage"
              title="Garage"
            >
              <Car className="w-5 h-5" />
            </Link>

            <CartIcon />
            <ThemeToggle />

            <MobileMenu>
              <MobileNavLinks isAdmin={isAdmin}>
                <MobileAuth userId={userId} />
              </MobileNavLinks>
            </MobileMenu>
          </div>
        </div>
      </header>
    </>
  )
}
