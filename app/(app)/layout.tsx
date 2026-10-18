import { Navigation } from "@/components/Navigation";

/** Écrans principaux : le contenu en haut, la barre d'onglets en bas. */
export default function EcransPrincipaux({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="onglets">
      <div className="onglets-contenu">{children}</div>
      <Navigation />
    </div>
  );
}