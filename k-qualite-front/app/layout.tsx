import type { Metadata } from "next";
import "./globals.css";
import "./styles/page-surface.css";
import "./styles/hover-morph.css";
import "./styles/scroll-reveal.css";
import Sidebar from "@/components/ui/Sidebar/Sidebar";
import { AuthProvider } from "@/context/AuthContext";
import MeshGlowBg from "@/components/backgrounds/MeshGlowBg/MeshGlowBg";
import ConstellationFieldLoader from "@/components/backgrounds/ConstellationFieldLoader/ConstellationFieldLoader";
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
        {/* Fond : CSS pur instantané + canvas interactif chargé en différé */}
        <MeshGlowBg />
        <ConstellationFieldLoader />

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
