import type { Metadata } from "next";
import "./styles/tokens.css";
import "./globals.css";
import "./styles/page-surface.css";
import "./styles/hover-morph.css";
import "./styles/scroll-reveal.css";
import Sidebar from "@/components/ui/Sidebar/Sidebar";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/components/ui/ToastProvider/ToastProvider";
import GuillocheDialBg from "@/components/backgrounds/GuillocheDialBg/GuillocheDialBg";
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
        {/* Fond : cadran guilloché fixe, éclairé par la souris */}
        <GuillocheDialBg />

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
