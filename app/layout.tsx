import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

/* Titres : une grotesque avec du caractère. Texte : une police d'appli, ronde et lisible. */
const titres = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-titres",
  display: "swap",
});

const corps = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-corps",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Unveil",
    template: "%s · Unveil",
  },
  description:
    "Fais connaissance par tes valeurs, puis dévoile-toi si vous le voulez tous les deux. Réservé aux adultes.",
};

export const viewport: Viewport = {
  themeColor: "#181226",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${titres.variable} ${corps.variable}`}>
      <body>
        <div className="appli">
          <a href="#contenu" className="lien-evitement">
            Aller au contenu
          </a>
          {children}
        </div>
      </body>
    </html>
  );
}
