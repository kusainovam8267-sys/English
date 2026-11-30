import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/lib/store";
import { AgeTheme } from "@/components/AgeTheme";
import { RegisterSW } from "@/components/RegisterSW";

export const metadata: Metadata = {
  title: "English Path",
  description: "Английский с нуля до B1: адаптивные уроки для детей и взрослых",
  appleWebApp: { capable: true, title: "English Path", statusBarStyle: "default" },
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#3478f6",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <AppProvider>
          <AgeTheme />
          <RegisterSW />
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
