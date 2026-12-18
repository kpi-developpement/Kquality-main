import type { Metadata } from "next";
import "./styles/tokens.css";
import "./globals.css";
import "./styles/page-surface.css";
import "./styles/hover-morph.css";
import "./styles/scroll-reveal.css";
import Sidebar from "@/components/ui/Sidebar/Sidebar";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/components/ui/ToastProvider/ToastProvider";
import SilkTopographyBg from "@/components/backgrounds/SilkTopographyBg/SilkTopographyBg";
import MotionRuntime from "@/components/animations/MotionRuntime/MotionRuntime";
import ScrollProgressLine from "@/components/animations/ScrollProgressLine/ScrollProgressLine";
import RouteScrollReset from "@/components/animations/RouteScrollReset/RouteScrollReset";
import FloatingTooltipHost from "@/components/ui/FloatingTooltipHost/FloatingTooltipHost";
import { uiFont, displayFont } from "./fonts";

export const metadata: Metadata = {
  title: "K-Qualité | Portail Partenaires",
  description: "Portail de transparence qualité et pénalités",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${uiFont.variable} ${displayFont.variable}`}>
      <body>
        {/* Fond : soie topographique ivoire en WebGL (repli CSS instantané) */}
        <SilkTopographyBg />
        <ScrollProgressLine />
        <FloatingTooltipHost />

        <MotionRuntime>
          <AuthProvider>
            <ToastProvider>
              <div className="app-layout">
                <Sidebar />
                <main className="main-content">
                  <div className="main-scroll-content">{children}</div>
                </main>
              </div>
              <RouteScrollReset />
            </ToastProvider>
          </AuthProvider>
        </MotionRuntime>

      </body>
    </html>
  );
}
