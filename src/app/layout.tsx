import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { LockGate } from "@/components/shell/LockGate";
import { PwaBoot } from "@/components/shell/PwaBoot";
import { TabBar } from "@/components/shell/TabBar";
import { ToastHost } from "@/components/shell/ToastHost";
import { UpdateBanner } from "@/components/shell/UpdateBanner";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: "Memory Lane",
  description: "A private place to remember the people in your life.",
  applicationName: "Memory Lane",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: { capable: true, title: "Memory Lane", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F5FB" },
    { media: "(prefers-color-scheme: dark)", color: "#100E1A" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // data-theme is set by the inline script before first paint, hence suppressHydrationWarning.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <PwaBoot />
        <LockGate>
          <div className="md:pl-60">
            <main className="mx-auto max-w-xl pb-[calc(theme(spacing.tabbar)+env(safe-area-inset-bottom))] md:max-w-2xl md:pb-0">
              {children}
            </main>
          </div>
          <TabBar />
          <UpdateBanner />
          <ToastHost />
        </LockGate>
      </body>
    </html>
  );
}
