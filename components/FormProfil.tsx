"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Bouton } from "./Button";
import { Champ } from "./Champ";
import { ZoneTexte } from "./ZoneTexte";
import { optionsRecherche } from "@/lib/donnees";
import { creerClient } from "@/lib/supabase/client";

/** Écran « Profil » : je me présente, je dis clairement ce que je recherche, avec aperçu en direct. */
export function FormProfil() {
  const [pseudo, setPseudo] = useState("");
  const [presentation, setPresentation] = useState("");
  const [recherche, setRecherche] = useState("");
  const [precision, setPrecision] = useState("");
  const [enregistre, setEnregistre] = useState(false);
  const [pause, setPause] = useState(false);
  const [pret, setPret] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");

  // On retrouve le profil enregistré dans la base de données.
  useEffect(() => {
    let actif = true;
    (async () => {
      const supabase = creerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data, error } = await supabase
        .from("profils")
        .select("pseudo, presentation, recherche, precision_recherche, en_pause")
        .eq("id", user.id)
        .single();
      if (!actif) return;
      if (error || !data) {
        setErreur("Impossible de charger ton profil. Recharge la page.");
        return;
      }
      setPseudo(data.pseudo);
      setPresentation(data.presentation);
      setRecherche(data.recherche);
      setPrecision(data.precision_recherche);
      setPause(data.en_pause);
      setPret(true);
    })();
    return () => {
      actif = false;
    };
  }, []);

  function modifier(action: () => void) {
    action();
    setEnregistre(false);
  }

  async function enregistrer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur("");
    setChargement(true);
    const supabase = creerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setChargement(false);
      return setErreur("Ta session a expiré. Reconnecte-toi.");
    }
    const { error } = await supabase
      .from("profils")
      .update({
        pseudo: pseudo.trim(),
        presentation: presentation.trim(),
        recherche,
        precision_recherche: precision.trim(),
      })
      .eq("id", user.id);
    setChargement(false);
    if (error) return setErreur("Ton profil n'a pas pu être enregistré. Réessaie.");
    setEnregistre(true);
  }

  const manque = [
    !pseudo.trim() && "un pseudonyme",
    !presentation.trim() && "une présentation",
    !recherche && "ce que tu recherches",
  ].filter(Boolean) as string[];

  const nom = pseudo.trim();
  const texte = presentation.trim();

  return (
    <>
      <section className="carte-sombre" aria-label="Aperçu : ce que les autres verront">
        <p className="carte-statut">Aperçu : ce que les autres verront</p>
        <div className="carte-entete">
          <div className="avatar" aria-hidden="true">
            {(nom.charAt(0) || "?").toUpperCase()}
          </div>
          <div>
            <h2 className="carte-nom">{nom || "Ton pseudonyme"}</h2>
            <p className="carte-statut">Profil anonyme</p>
          </div>
        </div>

        <p className="carte-description">
          {texte ? `« ${texte} »` : "Ta présentation apparaîtra ici."}
        </p>

        <div className="recherche">
          <span className="recherche-etiquette">Je recherche</span>
          <strong className="recherche-valeur">{recherche || "À choisir plus bas"}</strong>
          {precision.trim() && <span className="recherche-precision">{precision.trim()}</span>}
        </div>
      </section>

      <form className="feuille-colonne" onSubmit={enregistrer} aria-label="Modifier mon profil">
        <Champ
          id="pseudo"
          name="pseudo"
          label="Pseudonyme"
          aide="Ni nom complet ni photo : ton profil reste anonyme au départ."
          autoComplete="off"
          maxLength={30}
          value={pseudo}
          onChange={(e) => modifier(() => setPseudo(e.target.value))}
        />

        <ZoneTexte
          id="presentation"
          label="Je me présente"
          aide="Quelques mots sur toi et sur ce qui compte pour toi."
          max={500}
          valeur={presentation}
          onChange={(v) => modifier(() => setPresentation(v))}
        />

        <fieldset className="choix-groupe">
          <legend>Ce que je recherche</legend>
          <p className="champ-aide">
            Sois clair : c'est la première chose que les autres verront sur ton profil.
          </p>
          {optionsRecherche.map((option) => (
            <label key={option} className={`choix${recherche === option ? " choix-actif" : ""}`}>
              <input
                type="radio"
                name="recherche"
                value={option}
                checked={recherche === option}
                onChange={() => modifier(() => setRecherche(option))}
              />
              <span>{option}</span>
            </label>
          ))}
        </fieldset>

        <ZoneTexte
          id="precision"
          label="Pour préciser (facultatif)"
          aide="Une phrase pour dire ce que tu veux vraiment."
          max={200}
          petite
          valeur={precision}
          onChange={(v) => modifier(() => setPrecision(v))}
        />

        {erreur && (
          <p className="message-erreur" role="alert">
            {erreur}
          </p>
        )}

        <Bouton type="submit" pleine chargement={chargement} disabled={!pret}>
          Enregistrer
        </Bouton>

        {enregistre && (
          <p className="message-statut" role="status">
            {manque.length > 0
              ? `Profil enregistré. Pour apparaître dans Découvrir, il manque : ${manque.join(", ")}.`
              : pause
                ? "Profil enregistré. Il est en pause : tu n'apparais pas dans Découvrir."
                : "Profil enregistré. Il est visible par les autres personnes dans Découvrir."}
          </p>
        )}
      </form>
    </>
  );
}
