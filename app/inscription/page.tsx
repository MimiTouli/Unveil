import type { Metadata } from "next";
import { EnTete } from "@/components/EnTete";
import { FormAuth } from "@/components/FormAuth";

export const metadata: Metadata = { title: "Créer mon compte" };

export default function Inscription() {
  return (
    <main id="contenu" className="ecran">
      <EnTete
        titre="Créer mon compte"
        sousTitre="Ensuite, tu te présentes et tu dis ce que tu recherches."
        retour="/"
      />
      <div className="feuille">
        <FormAuth mode="inscription" />
      </div>
    </main>
  );
}
