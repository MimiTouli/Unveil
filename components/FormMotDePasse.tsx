"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { Bouton } from "./Button";
import { Champ } from "./Champ";
import { creerClient } from "@/lib/supabase/client";

/** « oubli » : demander un lien par e-mail. « nouveau » : choisir un nouveau mot de passe. */
export function FormMotDePasse({ mode }: { mode: "oubli" | "nouveau" }) {
  const router = useRouter();
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");
  const [envoye, setEnvoye] = useState(false);

  async function soumettre(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur("");
    const donnees = new FormData(e.currentTarget);
    const supabase = creerClient();
    setChargement(true);

    if (mode === "oubli") {
      const email = String(donnees.get("email") ?? "").trim();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?suite=/nouveau-mot-de-passe`,
      });
      setChargement(false);
      if (error && error.message.toLowerCase().includes("rate")) {
        return setErreur("Trop d'essais. Réessaie dans quelques minutes.");
      }
      // Même message que l'adresse existe ou non, pour ne pas révéler qui a un compte.
      setEnvoye(true);
      return;
    }

    const nouveau = String(donnees.get("mot-de-passe") ?? "");
    const { error } = await supabase.auth.updateUser({ password: nouveau });
    setChargement(false);
    if (error) return setErreur("Impossible de changer le mot de passe. Réessaie avec un autre mot de passe.");
    router.push("/profil");
    router.refresh();
  }

  if (envoye) {
    return (
      <p className="message-statut" role="status">
        Si cette adresse correspond à un compte, un message avec un lien vient d'être envoyé.
      </p>
    );
  }

  return (
    <form className="feuille-colonne" onSubmit={soumettre}>
      {mode === "oubli" ? (
        <Champ id="email" name="email" type="email" label="Adresse e-mail" autoComplete="email" required />
      ) : (
        <Champ
          id="mot-de-passe"
          name="mot-de-passe"
          type="password"
          label="Nouveau mot de passe"
          aide="8 caractères minimum."
          autoComplete="new-password"
          minLength={8}
          required
        />
      )}

      {erreur && (
        <p className="message-erreur" role="alert">
          {erreur}
        </p>
      )}

      <Bouton type="submit" pleine chargement={chargement}>
        {mode === "oubli" ? "Envoyer le lien" : "Enregistrer"}
      </Bouton>
    </form>
  );
}
