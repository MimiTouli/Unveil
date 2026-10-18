import { EnTete } from "@/components/EnTete";

/** Affiché tout de suite pendant que la conversation se charge. */
export default function ChargementConversation() {
  return (
    <main id="contenu" className="ecran">
      <EnTete titre="Conversation" sousTitre="Chargement…" retour="/messages" />
      <div className="feuille conversation-fil" aria-busy="true" />
    </main>
  );
}