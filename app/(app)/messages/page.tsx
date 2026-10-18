import type { Metadata } from "next";
import { EnTete } from "@/components/EnTete";
import { ListeConversations } from "@/components/ListeConversations";

export const metadata: Metadata = { title: "Messages" };

export default function Messages() {
  return (
    <main id="contenu" className="ecran">
      <EnTete titre="Messages" sousTitre="Tes conversations acceptées." />
      <div className="feuille feuille-colonne">
        <ListeConversations />
      </div>
    </main>
  );
}
