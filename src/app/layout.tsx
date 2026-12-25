import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { ThemeSync } from "@/components/layout/ThemeSync";
import { PwaInstallBanner } from "@/components/pwa/PwaInstallBanner";
import "./globals.css";

const appBaseUrl =
  process.env.NEXT_PUBLIC_APP_URL || "https://commutrivia.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(appBaseUrl),
  applicationName: "commutrivia",
  title: {
    default: "commutrivia — Express Transit Trivia Sprint",
    template: "%s | commutrivia",
  },
  description:
    "Mobile-first, transit-inspired 5-stop and 10-stop trivia sprints & live 1v1 battles across General, Music, Math, Science, History, and Movies in Indonesian & English.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "commutrivia",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  openGraph: {
    type: "website",
    siteName: "commutrivia",
    title: "commutrivia — Express Transit Trivia Sprint",
    description:
      "Board a 5-stop or 10-stop trivia sprint or race a commuter 1v1—bilingual ID/EN, zero login wall, and offline tunnel ready.",
    url: "/",
    locale: "en_US",
    alternateLocale: ["id_ID"],
  },
  twitter: {
    card: "summary_large_image",
    title: "commutrivia — Express Transit Trivia Sprint",
    description:
      "5-stop & 10-stop commuter trivia sprints in Solo or live 1v1 Battle mode (ID/EN).",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F4EE" },
    { media: "(prefers-color-scheme: dark)", color: "#0F141E" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-dvh bg-background text-foreground transit-grid-bg">
        <ThemeSync />
        <MotionProvider>
          <PwaInstallBanner />
          {children}
        </MotionProvider>
        <Toaster
          position="top-center"
          toastOptions={{
            className:
              "rounded-xl border border-border bg-card text-card-foreground font-sans text-sm shadow-md",
          }}
        />
      </body>
    </html>
  );
}
