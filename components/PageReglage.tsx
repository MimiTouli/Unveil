"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bouton, LienBouton } from "./Button";
import { Interrupteur } from "./Interrupteur";
import { creerClient } from "@/lib/supabase/client";

/** Contenu d'un écran de réglages. */
export function PageReglage({ section }: { section: string }) {
  const router = useRouter();
  const [pause, setPause] = useState(false);
  const [pret, setPret] = useState(false);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");
  const [confirme, setConfirme] = useState(false);
  const [chargement, setChargement] = useState(false);

  useEffect(() => {
    if (section !== "confidentialite") return;
    let actif = true;
    (async () => {
      const supabase = creerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from("profils").select("en_pause").eq("id", user.id).single();
      if (!actif) return;
      setPause(Boolean(data?.en_pause));
      setPret(true);
    })();
    return () => {
      actif = false;
    };
  }, [section]);

  async function changerPause(valeur: boolean) {
    setErreur("");
    const supabase = creerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const precedente = pause;
    setPause(valeur);
    const { error } = await supabase.from("profils").update({ en_pause: valeur }).eq("id", user.id);
    if (error) {
      setPause(precedente);
      setErreur("Le changement n'a pas pu être enregistré. Réessaie.");
    }
  }

  async function effacerReponses() {
    setErreur("");
    setMessage("");
    const supabase = creerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from("comptes_prives").update({ reponses: {} }).eq("user_id", user.id);
    if (error) setErreur("Tes réponses n'ont pas pu être effacées. Réessaie.");
    else setMessage("Tes réponses au questionnaire ont été effacées.");
  }

  async function supprimerCompte() {
    setErreur("");
    setChargement(true);
    const supabase = creerClient();
    const { error } = await supabase.rpc("supprimer_mon_compte");
    if (error) {
      setChargement(false);
      return setErreur("Ton compte n'a pas pu être supprimé. Réessaie.");
    }
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  if (section === "confidentialite") {
    return (
      <>
        <div className="liste">
          <Interrupteur
            titre="Mettre mon profil en pause"
            detail="Tu n'apparais plus dans Découvrir. Tes conversations en cours continuent."
            checked={pause}
            disabled={!pret}
            onChange={(e) => changerPause(e.target.checked)}
          />
        </div>
        <div className="texte-reglage">
          <h3>Ce que les autres voient</h3>
          <ul>
            <li>Ton pseudonyme, ta présentation et ce que tu recherches.</li>
            <li>Jamais ton e-mail ni ta date de naissance.</li>
          </ul>
          <h3>Ce qui reste privé</h3>
          <ul>
            <li>Tes réponses au questionnaire.</li>
            <li>Tes refus : la personne n'en est jamais informée.</li>
            <li>Les profils que tu passes dans Découvrir.</li>
          </ul>
          <h3>Tes données</h3>
          <p>
            Elles ne sont jamais vendues ni partagées avec des partenaires. Détail dans les{" "}
            <Link href="/conditions">conditions et la confidentialité</Link>.
          </p>
        </div>
        <Bouton variante="secondaire" pleine onClick={effacerReponses}>
          Effacer mes réponses au questionnaire
        </Bouton>
        {message && (
          <p className="message-statut" role="status">
            {message}
          </p>
        )}
        {erreur && (
          <p className="message-erreur" role="alert">
            {erreur}
          </p>
        )}
      </>
    );
  }

  if (section === "securite") {
    return (
      <>
        <LienBouton href="/nouveau-mot-de-passe" variante="secondaire">
          Changer mon mot de passe
        </LienBouton>
        <div className="texte-reglage">
          <h3>Si quelqu'un te met mal à l'aise</h3>
          <ul>
            <li>Dans une conversation, tu peux signaler ou bloquer la personne à tout moment.</li>
            <li>Bloquer est immédiat et la personne n'en est pas informée.</li>
          </ul>
          <h3>Nos conseils</h3>
          <ul>
            <li>Ne donne ni adresse, ni lieu de travail, ni informations bancaires.</li>
            <li>Pour une première rencontre, choisis un lieu public et préviens un proche.</li>
            <li>Ne montre ta photo que lorsque tu es à l'aise.</li>
          </ul>
        </div>
      </>
    );
  }

  if (section === "aide") {
    return (
      <div className="texte-reglage">
        <h3>Comment ça marche</h3>
        <ul>
          <li>Tu te présentes et tu dis ce que tu recherches.</li>
          <li>Tu découvres des profils anonymes, un à la fois.</li>
          <li>Si la personne accepte ta demande, vous pouvez discuter.</li>
        </ul>
        <h3>Les règles</h3>
        <ul>
          <li>Unveil est réservé aux personnes de 18 ans ou plus.</li>
          <li>Respect obligatoire : pas de harcèlement, pas de pression, pas de faux profils.</li>
          <li>Un signalement abusif ou répété peut entraîner la suspension du compte.</li>
        </ul>
        <p>
          Le texte complet est dans les <Link href="/conditions">conditions et la confidentialité</Link>.
        </p>
      </div>
    );
  }

  if (section === "suppression") {
    return (
      <>
        <div className="texte-reglage">
          <h3>Ce qui sera effacé</h3>
          <ul>
            <li>Ton compte, ton profil et ta présentation.</li>
            <li>Tes réponses au questionnaire.</li>
            <li>Tes demandes d'intérêt et tes messages.</li>
          </ul>
          <p>Cette action est définitive.</p>
        </div>
        <label className="case">
          <input type="checkbox" checked={confirme} onChange={(e) => setConfirme(e.target.checked)} />
          <span>Je comprends que mon compte et mes données seront effacés.</span>
        </label>
        {erreur && (
          <p className="message-erreur" role="alert">
            {erreur}
          </p>
        )}
        <Bouton pleine disabled={!confirme} chargement={chargement} onClick={supprimerCompte}>
          Supprimer mon compte
        </Bouton>
      </>
    );
  }

  return null;
}
