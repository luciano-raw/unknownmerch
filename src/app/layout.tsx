import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, IBM_Plex_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import { ThemeProvider } from "@/components/theme-provider";
import { MotionProvider } from "@/components/motion-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DiscountProvider } from "@/components/discount-provider";
import { OrganizationSchema } from "@/components/json-ld";
import { Suspense } from "react";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { PwaRegistrar } from "@/components/pwa-registrar";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#080808" },
    { media: "(prefers-color-scheme: light)", color: "#f5f5f5" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.unknownclub.store"),
  title: {
    default: "Unknown Club | Stance Culture & Streetwear",
    template: "%s | Unknown Club",
  },
  description:
    "Colección exclusiva de ropa y accesorios para amantes del tuning y stance. Poleras, polerones, stickers, llaveros y herramientas de cálculo de suspensión, offset y llantas en Chile.",
  keywords: [
    "unknown club",
    "stance chile",
    "accesorios autos tuning",
    "ropa tuning",
    "streetwear tuerca",
    "simulador de llantas",
    "calculadora de offset",
    "fitment chile",
    "stickers tuning",
    "talca",
    "linares",
    "tienda de accesorios stance",
    "accesorios para vehiculos",
    "stance",
  ],
  authors: [{ name: "Unknown Club" }],
  creator: "Unknown Club",
  publisher: "Unknown Club",
  formatDetection: {
    email: false,
    address: true,
    telephone: true,
  },
  openGraph: {
    title: "Unknown Club | Stance Culture & Streetwear",
    description: "Exclusive minimalist merch & stance culture from Unknown Club.",
    url: "https://www.unknownclub.store",
    siteName: "Unknown Club",
    locale: "es_CL",
    type: "website",
  },
  appleWebApp: {
    capable: true,
    title: "Unknown Club",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Unknown Club | Stance Culture & Streetwear",
    description: "Exclusive minimalist merch & stance culture from Unknown Club.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "https://www.unknownclub.store",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await currentUser();
  const discount = (user?.publicMetadata?.discount as number) || 0;

  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var theme = localStorage.getItem('theme');
                if (theme === 'light') {
                  document.documentElement.classList.remove('dark');
                } else {
                  document.documentElement.classList.add('dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased" suppressHydrationWarning>
        <ClerkProvider>
          <ThemeProvider>
            <MotionProvider>
              <DiscountProvider discount={discount} />
              <PwaRegistrar />
              <Suspense fallback={null}>
                <AnalyticsTracker />
              </Suspense>
              <Header />
              <div className="flex-1 flex flex-col">{children}</div>
              <Footer />
              <OrganizationSchema />
            </MotionProvider>
          </ThemeProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
