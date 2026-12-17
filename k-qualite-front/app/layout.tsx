import type { Metadata } from "next";
import "./styles/tokens.css";
import "./globals.css";
import "./styles/page-surface.css";
import "./styles/hover-morph.css";
import "./styles/scroll-reveal.css";
import Sidebar from "@/components/ui/Sidebar/Sidebar";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/components/ui/ToastProvider/ToastProvider";
import LuxeAuroraBg from "@/components/backgrounds/LuxeAuroraBg/LuxeAuroraBg";
import GoldOrbitSceneLoader from "@/components/backgrounds/GoldOrbitSceneLoader/GoldOrbitSceneLoader";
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
        {/* Fond : aurora CSS instantanée, puis scène 3D or chargée en différé */}
        <LuxeAuroraBg />
        <GoldOrbitSceneLoader />

        <AuthProvider>
          <ToastProvider>
            <div className="app-layout">
              <Sidebar />
              <main className="main-content">
                {children}
              </main>
            </div>
          </ToastProvider>
        </AuthProvider>

      </body>
    </html>
  );
}
