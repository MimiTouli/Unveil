/** Profil public tel qu'il est affiché aux autres personnes. */
export type ProfilPublic = {
  id: string;
  pseudo: string;
  presentation: string;
  recherche: string;
  precision_recherche: string;
};

export type Message = {
  id: string;
  auteur: string;
  texte: string;
  cree_le: string;
};

/** Choix proposés pour dire ce qu'on recherche (doivent rester identiques à supabase/schema.sql). */
export const optionsRecherche = [
  "Une relation sérieuse",
  "Une relation, sans me précipiter",
  "Des rencontres sans engagement",
  "De l'amitié d'abord",
  "Je ne sais pas encore",
];

/** Heure affichée dans une conversation. */
export function formaterHeure(iso: string): string {
  const date = new Date(iso);
  const aujourdhui = new Date();
  const memeJour = date.toDateString() === aujourdhui.toDateString();
  return memeJour
    ? date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}
