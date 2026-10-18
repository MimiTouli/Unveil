"use client";

import { useEffect, useRef, useState } from "react";
import { Bouton } from "./Button";
import { IconeChevron } from "./Icons";
import { etapeComplete, etapes, questionRepondue } from "@/lib/questionnaire";
import type { Reponses } from "@/lib/questionnaire";
import { creerClient } from "@/lib/supabase/client";

/** Questionnaire privé : 4 étapes, réponses enregistrées sur ton compte, jamais affichées sur le profil. */
export function Questionnaire() {
  const [reponses, setReponses] = useState<Reponses>({});
  const [ouverte, setOuverte] = useState<string | null>(null);
  const [pret, setPret] = useState(false);
  const [erreur, setErreur] = useState("");
  const utilisateur = useRef<string | null>(null);

  useEffect(() => {
    let actif = true;
    (async () => {
      const supabase = creerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !actif) return;
      utilisateur.current = user.id;
      const { data, error } = await supabase
        .from("comptes_prives")
        .select("reponses")
        .eq("user_id", user.id)
        .single();
      if (!actif) return;
      if (error) setErreur("Impossible de charger tes réponses. Recharge la page.");
      else setReponses((data?.reponses ?? {}) as Reponses);
      setPret(true);
    })();
    return () => {
      actif = false;
    };
  }, []);

  async function sauver(suivantes: Reponses) {
    setReponses(suivantes);
    if (!utilisateur.current) return;
    const { error } = await creerClient()
      .from("comptes_prives")
      .update({ reponses: suivantes })
      .eq("user_id", utilisateur.current);
    setErreur(error ? "Ta dernière réponse n'a pas pu être enregistrée. Vérifie ta connexion." : "");
  }

  function choisir(id: string, valeur: string) {
    sauver({ ...reponses, [id]: valeur });
  }

  function basculer(id: string, valeur: string, max: number) {
    const actuelles = Array.isArray(reponses[id]) ? (reponses[id] as string[]) : [];
    const suivantes = actuelles.includes(valeur)
      ? actuelles.filter((v) => v !== valeur)
      : actuelles.length < max
        ? [...actuelles, valeur]
        : actuelles;
    sauver({ ...reponses, [id]: suivantes });
  }

  function recommencer() {
    sauver({});
    setOuverte(null);
  }

  const terminees = etapes.filter((e) => etapeComplete(e, reponses)).length;
  const etape = etapes.find((e) => e.id === ouverte);

  if (etape) {
    const index = etapes.indexOf(etape);
    const suivante = etapes[index + 1];
    return (
      <>
        <div className="questionnaire-haut">
          <Bouton variante="secondaire" petit onClick={() => setOuverte(null)}>
            Retour
          </Bouton>
          <span className="progression-texte-sombre">
            Étape {index + 1} sur {etapes.length}
          </span>
        </div>

        <div>
          <h2 className="titre-etape">{etape.titre}</h2>
          <p className="champ-aide">{etape.intro}</p>
        </div>

        {erreur && (
          <p className="message-erreur" role="alert">
            {erreur}
          </p>
        )}

        {etape.questions.map((q) => {
          const valeur = reponses[q.id];
          const choisies = Array.isArray(valeur) ? valeur : [];
          return (
            <fieldset key={q.id} className="choix-groupe">
              <legend>{q.texte}</legend>
              {q.type === "multiple" && (
                <p className="champ-aide">
                  {choisies.length} sur {q.max} choisie{choisies.length > 1 ? "s" : ""}
                </p>
              )}
              {q.options.map((option) => {
                const actif = q.type === "multiple" ? choisies.includes(option) : valeur === option;
                const bloque = q.type === "multiple" && !actif && choisies.length >= (q.max ?? 1);
                return (
                  <label
                    key={option}
                    className={`choix${actif ? " choix-actif" : ""}`}
                    aria-disabled={bloque || undefined}
                  >
                    <input
                      type={q.type === "multiple" ? "checkbox" : "radio"}
                      name={q.id}
                      value={option}
                      checked={actif}
                      disabled={bloque}
                      onChange={() =>
                        q.type === "multiple"
                          ? basculer(q.id, option, q.max ?? 1)
                          : choisir(q.id, option)
                      }
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </fieldset>
          );
        })}

        {etapeComplete(etape, reponses) ? (
          <Bouton pleine onClick={() => setOuverte(suivante ? suivante.id : null)}>
            {suivante ? "Étape suivante" : "Terminer"}
          </Bouton>
        ) : (
          <p className="note">
            Réponds à toutes les questions pour valider cette étape. Tes réponses sont enregistrées au fur
            et à mesure.
          </p>
        )}
      </>
    );
  }

  return (
    <>
      <section className="progression-carte" aria-labelledby="titre-questionnaire">
        <h2 id="titre-questionnaire">Ton questionnaire</h2>
        <p className="progression-texte">
          Tes réponses servent à repérer les incompatibilités essentielles. Les réponses privées ne
          sont jamais publiées sur ton profil.
        </p>
        <div
          className="progression-piste"
          role="progressbar"
          aria-label="Avancement du questionnaire"
          aria-valuemin={0}
          aria-valuemax={etapes.length}
          aria-valuenow={terminees}
        >
          <div
            className="progression-barre"
            style={{ width: `${(terminees / etapes.length) * 100}%` }}
          />
        </div>
        <p className="progression-texte">
          {terminees === etapes.length
            ? "Questionnaire terminé. Tu peux modifier une étape quand tu veux."
            : `${terminees} étape${terminees > 1 ? "s" : ""} sur ${etapes.length}`}
        </p>
      </section>

      {erreur && (
        <p className="message-erreur" role="alert">
          {erreur}
        </p>
      )}

      <h2 className="titre-section">Les étapes</h2>
      <div className="liste">
        {etapes.map((e) => {
          const faites = e.questions.filter((q) => questionRepondue(q, reponses)).length;
          const complete = etapeComplete(e, reponses);
          const statut = !pret
            ? ""
            : complete
              ? "Terminé"
              : faites > 0
                ? `${faites}/${e.questions.length}`
                : "À faire";
          return (
            <button
              key={e.id}
              type="button"
              className="ligne ligne-bouton"
              onClick={() => setOuverte(e.id)}
            >
              <div className="ligne-texte">
                <div className="ligne-titre">{e.titre}</div>
                <div className="ligne-detail">{e.intro}</div>
              </div>
              <span className={`puce-statut${complete ? " puce-statut-ok" : ""}`}>{statut}</span>
              <IconeChevron className="chevron" />
            </button>
          );
        })}
      </div>

      {terminees > 0 && (
        <Bouton variante="secondaire" pleine onClick={recommencer}>
          Effacer mes réponses
        </Bouton>
      )}
      <p className="note">
        Tes réponses sont privées. Pour l'instant, elles ne servent pas encore à classer les profils.
      </p>
    </>
  );
}
