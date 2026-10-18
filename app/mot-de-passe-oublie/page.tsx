import type { Metadata } from "next";
import { EnTete } from "@/components/EnTete";
import { FormMotDePasse } from "@/components/FormMotDePasse";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function MotDePasseOublie() {
  return (
    <main id="contenu" className="ecran">
      <EnTete titre="Mot de passe oublié" sousTitre="Nous t'envoyons un lien par e-mail." retour="/connexion" />
      <div className="feuille">
        <FormMotDePasse mode="oubli" />
      </div>
    </main>
  );
}
