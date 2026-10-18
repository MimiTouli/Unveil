import type { Metadata } from "next";
import Link from "next/link";
import { BoutonDeconnexion } from "@/components/BoutonDeconnexion";
import { EnTete } from "@/components/EnTete";
import { FormProfil } from "@/components/FormProfil";
import { IconeChevron } from "@/components/Icons";
import { sections } from "@/lib/reglages";

export const metadata: Metadata = { title: "Profil" };

export default function Profil() {
  return (
    <main id="contenu" className="ecran">
      <EnTete titre="Profil" sousTitre="Présente-toi et dis clairement ce que tu recherches." />
      <div className="feuille feuille-colonne">
        <FormProfil />

        <h2 className="titre-section">Réglages</h2>
        <div className="liste">
          {sections.map((s) => (
            <Link key={s.id} href={`/reglages/${s.id}`} className="ligne">
              <div className="ligne-texte">
                <div className="ligne-titre">{s.titre}</div>
              </div>
              <IconeChevron className="chevron" />
            </Link>
          ))}
          <BoutonDeconnexion />
        </div>
      </div>
    </main>
  );
}
