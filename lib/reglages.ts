export type SectionReglage = { id: string; titre: string; intro: string };

export const sections: SectionReglage[] = [
  { id: "confidentialite", titre: "Confidentialité", intro: "Ce que les autres voient, et ce qui reste privé." },
  { id: "securite", titre: "Sécurité", intro: "Protéger ton compte et rester en sécurité." },
  { id: "aide", titre: "Aide et conditions", intro: "Comment Unveil fonctionne et les règles à respecter." },
  { id: "suppression", titre: "Supprimer mon compte", intro: "Effacer définitivement tes données." },
];
