import type { Metadata } from "next";
import { EnTete } from "@/components/EnTete";
import { ListeInterets } from "@/components/ListeInterets";

export const metadata: Metadata = { title: "Intérêts" };

export default function Interets() {
  return (
    <main id="contenu" className="ecran">
      <EnTete titre="Intérêts" sousTitre="Tes demandes reçues et envoyées." />
      <div className="feuille feuille-colonne">
        <ListeInterets />
      </div>
    </main>
  );
}
