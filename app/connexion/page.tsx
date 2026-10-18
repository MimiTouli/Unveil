import type { Metadata } from "next";
import { EnTete } from "@/components/EnTete";
import { FormAuth } from "@/components/FormAuth";

export const metadata: Metadata = { title: "Me connecter" };

export default function Connexion() {
  return (
    <main id="contenu" className="ecran">
      <EnTete titre="Me connecter" sousTitre="Content de te revoir." retour="/" />
      <div className="feuille">
        <FormAuth mode="connexion" />
      </div>
    </main>
  );
}
