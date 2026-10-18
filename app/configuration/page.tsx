import { EnTete } from "@/components/EnTete";

export default function Configuration() {
  return (
    <main id="contenu" className="ecran">
      <EnTete titre="Configuration" sousTitre="Il manque la connexion à la base de données." />
      <div className="feuille">
        <div className="texte-reglage">
          <h3>À faire une seule fois</h3>
          <ul>
            <li>Copie le fichier <code>.env.example</code> en <code>.env.local</code>.</li>
            <li>
              Colle l'adresse du projet et la clé publique Supabase (Project Settings, API).
            </li>
            <li>Relance <code>npm run dev</code>.</li>
          </ul>
          <p>Le détail pas à pas se trouve dans le fichier DEPLOIEMENT.md.</p>
        </div>
      </div>
    </main>
  );
}
