import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/store/provider";
import { SidebarProvider } from "@/context/SidebarProvider";
import { ModalProvider } from "@/context/ModalProvider";
import { OverlayProvider } from "@/context/OverlayProvider";
import { BottomBarProvider } from "@/context/BottomBarProvider";
import { ProfileProvider } from "@/context/ProfileProvider";
import { LanguageProvider } from "@/context/LanguageProvider";
import { I18nProvider } from "@/context/I18nProvider";
import { ToastProvider } from "@/context/ToastProvider";
import { GameProvider } from "@/context/GameProvider";
import LayoutContent from "@/components/LayoutContent";
import LoadingScreen from "@/components/LoadingScreen";
import AuthInitializer from "@/components/AuthInitializer";
import PWAMetaTags from "@/components/PWAMetaTags";

const montserrat = Montserrat({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
  fallback: [
    "system-ui",
    "-apple-system",
    "BlinkMacSystemFont",
    "arial",
    "sans-serif",
  ],
  preload: true,
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  title: "777OK Casino",
  description: "777OK Casino - 在线娱乐平台",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "777OK Casino",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0E141C",
  viewportFit: "cover", // 允许内容延伸到安全区域，消除底部白边
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${montserrat.className}  antialiased`}>
        <PWAMetaTags />
        <StoreProvider>
          <AuthInitializer />
          <I18nProvider>
            <ToastProvider>
              <GameProvider>
                <LoadingScreen />
                <SidebarProvider>
                  <LanguageProvider>
                    <ModalProvider>
                      <OverlayProvider>
                        <BottomBarProvider>
                          <ProfileProvider>
                            <LayoutContent>{children}</LayoutContent>
                          </ProfileProvider>
                        </BottomBarProvider>
                      </OverlayProvider>
                    </ModalProvider>
                  </LanguageProvider>
                </SidebarProvider>
              </GameProvider>
            </ToastProvider>
          </I18nProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
