import type { Metadata } from "next";
import { EnTete } from "@/components/EnTete";
import { Questionnaire } from "@/components/Questionnaire";

export const metadata: Metadata = { title: "Mon espace" };

export default function MonEspace() {
  return (
    <main id="contenu" className="ecran">
      <EnTete titre="Mon espace" sousTitre="Ce qui compte pour toi, en privé." />
      <div className="feuille feuille-colonne">
        <Questionnaire />
      </div>
    </main>
  );
}
