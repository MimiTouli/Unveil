import type { Metadata } from "next";
import { EnTete } from "@/components/EnTete";
import { FormMotDePasse } from "@/components/FormMotDePasse";

export const metadata: Metadata = { title: "Nouveau mot de passe" };

export default function NouveauMotDePasse() {
  return (
    <main id="contenu" className="ecran">
      <EnTete titre="Nouveau mot de passe" sousTitre="Choisis un mot de passe que tu n'utilises nulle part ailleurs." retour="/profil" />
      <div className="feuille">
        <FormMotDePasse mode="nouveau" />
      </div>
    </main>
  );
}
