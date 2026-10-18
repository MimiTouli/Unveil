import { LienBouton } from "@/components/Button";

export default function Bienvenue() {
  return (
    <main id="contenu" className="accueil">
      <span className="logo">Unveil</span>

      <div className="accueil-visuel" aria-hidden="true">
        <div className="duo">
          <span className="duo-forme duo-forme-a" />
          <span className="duo-forme duo-forme-b" />
          <span className="duo-voile" />
        </div>
      </div>

      <div>
        <h1 className="accueil-titre">Et si vous commenciez par ce qui vous rapproche ?</h1>
        <p className="accueil-texte">
          Présentez-vous et dites clairement ce que vous recherchez. Le visage vient après, si
          vous le voulez tous les deux.
        </p>
      </div>

      <div className="accueil-actions">
        <LienBouton href="/inscription">Créer mon compte</LienBouton>
        <LienBouton href="/connexion" variante="contour-clair">
          J'ai déjà un compte
        </LienBouton>
      </div>

      
    </main>
  );
}
