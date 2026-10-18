"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Bouton } from "./Button";
import { Champ } from "./Champ";
import { creerClient } from "@/lib/supabase/client";

/** Date la plus récente possible pour avoir 18 ans aujourd'hui (format AAAA-MM-JJ). */
function dateMajorite() {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 18);
  return d.toISOString().slice(0, 10);
}

function traduireErreur(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "E-mail ou mot de passe incorrect.";
  if (m.includes("not confirmed")) return "Confirme d'abord ton adresse e-mail grâce au lien reçu par message.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "Trop d'essais ou limite d'e-mails atteinte (Supabase n'en envoie que quelques-uns par heure en test). Réessaie plus tard.";
  if (m.includes("api key") || m.includes("apikey"))
    return "La clé Supabase de .env.local est incorrecte. Recopie la clé publique (publishable ou anon), sans espace.";
  if (m.includes("failed to fetch") || m.includes("networkerror") || m.includes("load failed"))
    return "Impossible de joindre Supabase. Vérifie l'adresse du projet dans .env.local, puis relance npm run dev.";
  if (m.includes("sending") && m.includes("email"))
    return "Supabase n'a pas pu envoyer l'e-mail de confirmation. Attends un peu, ou vérifie la configuration des e-mails.";
  if (m.includes("database error"))
    return "Création du compte impossible. Vérifie que tu as 18 ans ou plus et que le script supabase/schema.sql a bien été exécuté.";
  if (m.includes("already registered")) return "Un compte existe déjà avec cette adresse. Connecte-toi.";
  if (m.includes("password")) return "Mot de passe refusé : 8 caractères minimum.";
  if (m.includes("email") && m.includes("invalid")) return "Cette adresse e-mail n'est pas valide.";
  // Message technique ajouté pour comprendre le problème.
  return `Une erreur est survenue. Réessaie dans un instant. (Détail : ${message})`;
}

/** Formulaire d'inscription ou de connexion. */
export function FormAuth({ mode }: { mode: "inscription" | "connexion" }) {
  const router = useRouter();
  const inscription = mode === "inscription";
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");
  const [verifierMail, setVerifierMail] = useState(false);
  const [lienErreur, setLienErreur] = useState(false);

  useEffect(() => {
    setLienErreur(new URLSearchParams(window.location.search).get("erreur") === "lien");
  }, []);

  async function soumettre(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur("");
    const donnees = new FormData(e.currentTarget);
    const email = String(donnees.get("email") ?? "").trim();
    const motDePasse = String(donnees.get("mot-de-passe") ?? "");
    const naissance = String(donnees.get("naissance") ?? "");

    if (inscription && (!naissance || naissance > dateMajorite())) {
      setErreur("Unveil est réservé aux personnes de 18 ans ou plus.");
      return;
    }

    setChargement(true);
    const supabase = creerClient();

    if (inscription) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: motDePasse,
        options: {
          data: { date_naissance: naissance },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      setChargement(false);
      if (error) return setErreur(traduireErreur(error.message));
      if (data.session) {
        router.push("/profil");
        router.refresh();
      } else {
        setVerifierMail(true);
      }
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password: motDePasse });
    setChargement(false);
    if (error) return setErreur(traduireErreur(error.message));
    router.push("/decouvrir");
    router.refresh();
  }

  if (verifierMail) {
    return (
      <div className="feuille-colonne">
        <p className="message-statut" role="status">
          Presque fini ! Nous t'avons envoyé un message : ouvre le lien qu'il contient pour confirmer ton
          adresse, puis tu pourras te présenter.
        </p>
        <p className="note">Rien reçu ? Regarde dans tes courriers indésirables.</p>
      </div>
    );
  }

  return (
    <form className="feuille-colonne" onSubmit={soumettre}>
      {lienErreur && !inscription && (
        <p className="message-erreur" role="alert">
          Ce lien n'est plus valable. Connecte-toi, ou redemande un lien.
        </p>
      )}

      <Champ id="email" name="email" type="email" label="Adresse e-mail" autoComplete="email" required />
      <Champ
        id="mot-de-passe"
        name="mot-de-passe"
        type="password"
        label="Mot de passe"
        aide={inscription ? "8 caractères minimum." : undefined}
        autoComplete={inscription ? "new-password" : "current-password"}
        minLength={inscription ? 8 : undefined}
        required
      />

      {inscription && (
        <>
          <Champ
            id="naissance"
            name="naissance"
            type="date"
            label="Date de naissance"
            aide="Unveil est réservé aux personnes de 18 ans ou plus. Elle reste privée."
            max={dateMajorite()}
            min="1900-01-01"
            required
          />
          <label className="case">
            <input type="checkbox" required />
            <span>
              J'ai 18 ans ou plus et j'accepte les{" "}
              <Link href="/conditions">conditions d'utilisation</Link>.
            </span>
          </label>
        </>
      )}

      {erreur && (
        <p className="message-erreur" role="alert">
          {erreur}
        </p>
      )}

      <Bouton type="submit" pleine chargement={chargement}>
        {inscription ? "Continuer" : "Me connecter"}
      </Bouton>

      {!inscription && (
        <p className="lien-discret">
          <Link href="/mot-de-passe-oublie">Mot de passe oublié ?</Link>
        </p>
      )}

      <p className="lien-discret">
        {inscription ? (
          <>
            Tu as déjà un compte ? <Link href="/connexion">Me connecter</Link>
          </>
        ) : (
          <>
            Pas encore de compte ? <Link href="/inscription">Créer mon compte</Link>
          </>
        )}
      </p>
    </form>
  );
}
