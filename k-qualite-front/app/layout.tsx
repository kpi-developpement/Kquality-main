import type { Metadata } from "next";
import "./globals.css";
import "./styles/page-surface.css";
import "./styles/hover-morph.css";
import "./styles/scroll-reveal.css";
import Sidebar from "@/components/ui/Sidebar/Sidebar";
import { AuthProvider } from "@/context/AuthContext";
import LuxeAuroraBg from "@/components/backgrounds/LuxeAuroraBg/LuxeAuroraBg";
import MorphCursorReticle from "@/components/animations/MorphCursorReticle/MorphCursorReticle";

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
    <html lang="fr">
      <body>
        {/* Fond global blanc & bleu, animé uniquement en transform/opacity */}
        <LuxeAuroraBg />

        <AuthProvider>
          <div className="app-layout">
            <Sidebar />
            <main className="main-content">
              {children}
            </main>
          </div>
        </AuthProvider>

        <MorphCursorReticle />
      </body>
    </html>
  );
}
