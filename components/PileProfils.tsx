"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bouton, LienBouton } from "./Button";
import { EtatVide } from "./Etats";
import { IconeCadenas } from "./Icons";
import type { ProfilPublic } from "@/lib/donnees";
import { creerClient } from "@/lib/supabase/client";

type Etat = "chargement" | "pret" | "erreur" | "profil-incomplet";

/** « Découvrir » : un profil anonyme à la fois, sans swipe obligatoire. */
export function PileProfils() {
  const [etat, setEtat] = useState<Etat>("chargement");
  const [profils, setProfils] = useState<ProfilPublic[]>([]);
  const [index, setIndex] = useState(0);
  const [confirmation, setConfirmation] = useState(false);
  const [dernier, setDernier] = useState<string | null>(null);
  const [erreurEnvoi, setErreurEnvoi] = useState("");
  const [occupe, setOccupe] = useState(false);
  const utilisateur = useRef<string | null>(null);
  const profil = profils[index];

  const charger = useCallback(async () => {
    setEtat("chargement");
    const supabase = creerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return setEtat("erreur");
    utilisateur.current = user.id;

    const { data: moi } = await supabase
      .from("profils")
      .select("pseudo, presentation, recherche")
      .eq("id", user.id)
      .single();
    if (!moi || !moi.pseudo || !moi.presentation || !moi.recherche) return setEtat("profil-incomplet");

    const { data, error } = await supabase.rpc("profils_a_decouvrir", { limite: 20 });
    if (error) return setEtat("erreur");
    setProfils((data ?? []) as ProfilPublic[]);
    setIndex(0);
    setEtat("pret");
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  useEffect(() => {
    if (!confirmation) return;
    const fermer = (e: KeyboardEvent) => {
      if (e.key === "Escape") setConfirmation(false);
    };
    window.addEventListener("keydown", fermer);
    return () => window.removeEventListener("keydown", fermer);
  }, [confirmation]);

  async function passer() {
    if (!profil || !utilisateur.current) return;
    setDernier(null);
    setErreurEnvoi("");
    const vers = profil.id;
    setIndex((i) => i + 1);
    // Mémorisé en privé pour ne plus le proposer ; si cela échoue, il pourra simplement revenir.
    await creerClient().from("vus").insert({ de: utilisateur.current, vers });
  }

  async function envoyer() {
    if (!profil) return;
    setOccupe(true);
    setErreurEnvoi("");
    const { error } = await creerClient().rpc("manifester_interet", { cible: profil.id });
    setOccupe(false);
    setConfirmation(false);
    if (error) {
      setErreurEnvoi(
        error.code === "P0001" ? error.message : "La demande n'a pas pu être envoyée. Réessaie dans un instant.",
      );
      return;
    }
    setDernier(profil.pseudo);
    setIndex((i) => i + 1);
  }

  async function revoirPasses() {
    if (!utilisateur.current) return;
    await creerClient().from("vus").delete().eq("de", utilisateur.current);
    setDernier(null);
    charger();
  }

  if (etat === "chargement") {
    return (
      <p className="note" role="status">
        Chargement des profils…
      </p>
    );
  }

  if (etat === "erreur") {
    return (
      <EtatVide
        titre="Impossible de charger les profils"
        action={<Bouton onClick={charger}>Réessayer</Bouton>}
      >
        Vérifie ta connexion, puis réessaie.
      </EtatVide>
    );
  }

  if (etat === "profil-incomplet") {
    return (
      <EtatVide
        titre="Présente-toi d'abord"
        action={<LienBouton href="/profil" pleine={false}>Compléter mon profil</LienBouton>}
      >
        Pour voir des profils, il faut un pseudonyme, une présentation et ce que tu recherches. C'est
        aussi ce que les autres verront de toi.
      </EtatVide>
    );
  }

  if (!profil) {
    return (
      <>
        {dernier && (
          <p className="message-statut" role="status">
            Demande d'intérêt envoyée à {dernier}. Cette personne peut y répondre quand elle veut, sans
            pression.
          </p>
        )}
        <EtatVide
          titre="Tu as tout vu pour le moment"
          action={
            <div className="fenetre-actions">
              <Bouton onClick={charger}>Actualiser</Bouton>
              <Bouton variante="secondaire" onClick={revoirPasses}>
                Revoir les profils passés
              </Bouton>
            </div>
          }
        >
          Nous n'inventons pas de profils pour remplir l'écran. Reviens plus tard : de nouvelles
          personnes rejoignent Unveil.
        </EtatVide>
      </>
    );
  }

  return (
    <>
      {dernier && (
        <p className="message-statut" role="status">
          Demande d'intérêt envoyée à {dernier}. Tu peux continuer à découvrir d'autres profils.
        </p>
      )}
      {erreurEnvoi && (
        <p className="message-erreur" role="alert">
          {erreurEnvoi}
        </p>
      )}

      <article className="carte-sombre" aria-label={`Profil anonyme de ${profil.pseudo}`}>
        <div className="carte-entete">
          <div className="avatar" aria-hidden="true">
            {profil.pseudo.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="carte-nom">{profil.pseudo}</h2>
            <p className="carte-statut">Profil anonyme</p>
          </div>
        </div>

        <p className="carte-description">« {profil.presentation} »</p>

        <div className="recherche">
          <span className="recherche-etiquette">Je recherche</span>
          <strong className="recherche-valeur">{profil.recherche}</strong>
          {profil.precision_recherche && (
            <span className="recherche-precision">{profil.precision_recherche}</span>
          )}
        </div>

        <p className="carte-confidentialite">
          <IconeCadenas width={16} height={16} />
          Aucune photo n'est affichée sur un profil anonyme.
        </p>
      </article>

      <div className="actions-bas">
        <Bouton variante="secondaire" onClick={passer}>
          Passer
        </Bouton>
        <Bouton onClick={() => setConfirmation(true)}>Manifester mon intérêt</Bouton>
      </div>

      <p className="compteur-profils">
        {index + 1} sur {profils.length}
      </p>

      {confirmation && (
        <div className="fenetre-fond" onClick={() => setConfirmation(false)}>
          <div
            className="fenetre"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titre-confirmation"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="titre-confirmation">Envoyer une demande d'intérêt ?</h2>
            <p className="texte-doux">
              Cette personne pourra consulter ton profil anonyme et choisir librement de répondre.
            </p>
            <div className="fenetre-actions">
              <Bouton onClick={envoyer} chargement={occupe} autoFocus>
                Envoyer
              </Bouton>
              <Bouton variante="secondaire" onClick={() => setConfirmation(false)}>
                Annuler
              </Bouton>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
