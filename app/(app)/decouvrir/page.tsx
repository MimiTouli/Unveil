import type { Metadata } from "next";
import { EnTete } from "@/components/EnTete";
import { PileProfils } from "@/components/PileProfils";

export const metadata: Metadata = { title: "Découvrir" };

export default function Decouvrir() {
  return (
    <main id="contenu" className="ecran">
      <EnTete titre="Découvrir" sousTitre="Des profils qui disent clairement ce qu'ils recherchent." />
      <div className="feuille feuille-colonne">
        <PileProfils />
      </div>
    </main>
  );
}
