import type { Metadata } from "next";
import { EnTete } from "@/components/EnTete";

export const metadata: Metadata = { title: "Conditions et confidentialité" };

export default function Conditions() {
  return (
    <main id="contenu" className="ecran">
      <EnTete titre="Conditions" sousTitre="Règles d'utilisation et protection de tes données." retour="/inscription" />
      <div className="feuille">
        <div className="texte-reglage">
          <p className="note">
            Version de travail du lancement de test. Ces textes doivent être relus par un juriste avant
            l'ouverture à un large public.
          </p>

          <h3>Qui peut utiliser Unveil</h3>
          <ul>
            <li>Les personnes de 18 ans ou plus, une seule fois, avec leurs propres informations.</li>
            <li>Un compte appartenant à une personne mineure est fermé.</li>
          </ul>

          <h3>Les règles de vie</h3>
          <ul>
            <li>Respect : pas de harcèlement, de menaces, de pression ni de propos haineux.</li>
            <li>Pas de faux profil, pas d'usurpation, pas de contenu sexuel non sollicité.</li>
            <li>Pas de publicité, de démarchage ni de demande d'argent.</li>
            <li>Un compte peut être suspendu ou fermé en cas de non-respect de ces règles.</li>
          </ul>

          <h3>Les données que nous gardons</h3>
          <ul>
            <li>Ton e-mail et ta date de naissance (privés, jamais montrés aux autres).</li>
            <li>Ton pseudonyme, ta présentation et ce que tu recherches (visibles par les autres).</li>
            <li>Tes réponses au questionnaire (privées).</li>
            <li>Tes demandes d'intérêt et tes messages.</li>
          </ul>

          <h3>Ce que nous ne faisons pas</h3>
          <ul>
            <li>Nous ne vendons pas tes données et ne les partageons pas avec des partenaires.</li>
            <li>Nous ne montrons jamais un refus à la personne concernée.</li>
          </ul>

          <h3>Tes droits</h3>
          <ul>
            <li>Tu peux modifier ton profil à tout moment.</li>
            <li>Tu peux supprimer ton compte et toutes tes données depuis Profil, Réglages.</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
