/** Questionnaire privé : les réponses ne sont jamais affichées sur le profil. */

export type Question = {
  id: string;
  texte: string;
  /** "unique" : une seule réponse. "multiple" : plusieurs réponses possibles, jusqu'à `max`. */
  type: "unique" | "multiple";
  max?: number;
  options: string[];
};

export type Etape = {
  id: string;
  titre: string;
  intro: string;
  questions: Question[];
};

export const etapes: Etape[] = [
  {
    id: "intentions",
    titre: "Intentions relationnelles",
    intro: "Ce que tu attends d'une relation, sans te juger.",
    questions: [
      {
        id: "rythme",
        texte: "À quel rythme aimes-tu avancer ?",
        type: "unique",
        options: ["Doucement, en prenant le temps", "Naturellement, sans règle", "Assez vite si le courant passe"],
      },
      {
        id: "exclusivite",
        texte: "Quel type de relation te correspond ?",
        type: "unique",
        options: ["Exclusive", "Ouverte à discuter", "Je préfère ne pas me prononcer"],
      },
      {
        id: "communication",
        texte: "Comment aimes-tu rester en contact ?",
        type: "unique",
        options: ["Tous les jours", "Quelques fois par semaine", "Surtout quand on se voit"],
      },
    ],
  },
  {
    id: "valeurs",
    titre: "Valeurs importantes",
    intro: "Ce qui compte vraiment pour toi chez quelqu'un.",
    questions: [
      {
        id: "valeurs",
        texte: "Choisis jusqu'à 3 valeurs essentielles.",
        type: "multiple",
        max: 3,
        options: ["Honnêteté", "Respect", "Humour", "Curiosité", "Bienveillance", "Ambition", "Loyauté", "Liberté"],
      },
      {
        id: "desaccord",
        texte: "En cas de désaccord, tu préfères…",
        type: "unique",
        options: ["En parler tout de suite", "Prendre du recul d'abord", "Trouver un compromis"],
      },
    ],
  },
  {
    id: "mode-de-vie",
    titre: "Mode de vie",
    intro: "Ton quotidien, pour repérer ce qui s'accorde ou non.",
    questions: [
      {
        id: "soirees",
        texte: "Tes week-ends idéaux ?",
        type: "unique",
        options: ["Sorties et soirées", "Un mélange des deux", "Calme et à la maison"],
      },
      {
        id: "sport",
        texte: "Le sport dans ta vie ?",
        type: "unique",
        options: ["Très présent", "De temps en temps", "Pas vraiment"],
      },
      {
        id: "tabac",
        texte: "Le tabac, pour toi ?",
        type: "unique",
        options: ["Ça ne me gêne pas", "Je préfère l'éviter", "C'est rédhibitoire"],
      },
    ],
  },
  {
    id: "projets",
    titre: "Projets futurs",
    intro: "Où tu te vois dans quelques années.",
    questions: [
      {
        id: "enfants",
        texte: "Les enfants, un jour ?",
        type: "unique",
        options: ["Oui", "Peut-être", "Non", "Je ne sais pas encore"],
      },
      {
        id: "lieu",
        texte: "Tu te vois vivre…",
        type: "unique",
        options: ["Dans ma ville actuelle", "Ailleurs en France", "À l'étranger", "Je ne sais pas encore"],
      },
    ],
  },
];

export type Reponses = Record<string, string | string[]>;

/** Une question est complète quand elle a au moins une réponse. */
export function questionRepondue(q: Question, r: Reponses): boolean {
  const v = r[q.id];
  return Array.isArray(v) ? v.length > 0 : Boolean(v);
}

export function etapeComplete(e: Etape, r: Reponses): boolean {
  return e.questions.every((q) => questionRepondue(q, r));
}
