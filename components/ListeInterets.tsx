"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bouton, LienBouton } from "./Button";
import { EtatVide } from "./Etats";
import { IconeChevron } from "./Icons";
import type { ProfilPublic } from "@/lib/donnees";
import { creerClient } from "@/lib/supabase/client";
import { useChangements } from "@/lib/useChangements";

type Vue = "recues" | "envoyees";

type Demande = {
  id: string;
  de: string;
  vers: string;
  statut: "en_attente" | "acceptee" | "refusee";
  profil?: ProfilPublic;
};

/** « Intérêts » : demandes reçues et envoyées, avec leur statut. */
export function ListeInterets() {
  const router = useRouter();
  const [vue, setVue] = useState<Vue>("recues");
  const [moi, setMoi] = useState<string | null>(null);
  const [demandes, setDemandes] = useState<Demande[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [acceptees, setAcceptees] = useState<string[]>([]);

  const charger = useCallback(async () => {
    const supabase = creerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    setMoi(user.id);

    const { data, error } = await supabase
      .from("interets")
      .select("id, de, vers, statut")
      .order("cree_le", { ascending: false });
    if (error) {
      setErreur("Impossible de charger tes demandes. Réessaie dans un instant.");
      setChargement(false);
      return;
    }

    const lignes = (data ?? []) as Demande[];
    const ids = Array.from(new Set(lignes.map((d) => (d.de === user.id ? d.vers : d.de))));
    const { data: profils } = ids.length
      ? await supabase
          .from("profils")
          .select("id, pseudo, presentation, recherche, precision_recherche")
          .in("id", ids)
      : { data: [] };
    const parId = new Map((profils ?? []).map((p): [string, ProfilPublic] => [p.id, p as ProfilPublic]));

    setDemandes(lignes.map((d) => ({ ...d, profil: parId.get(d.de === user.id ? d.vers : d.de) })));
    setErreur("");
    setChargement(false);
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  // Nouvelle demande reçue, ou réponse à l'une des tiennes : la liste se met à jour.
  useChangements("liste-interets", ["interets"], charger);

  async function repondre(id: string, accepter: boolean) {
    setErreur("");
    const { error } = await creerClient().rpc("repondre_interet", { demande: id, accepter });
    if (error) {
      setErreur("Ta réponse n'a pas pu être enregistrée. Réessaie.");
      return;
    }
    if (accepter) setAcceptees((a) => [...a, id]);
    // Un refus reste privé : la demande disparaît simplement de la liste.
    else setDemandes((d) => d.filter((x) => x.id !== id));
    router.refresh();
  }

  const recues = demandes.filter(
    (d) => d.vers === moi && (d.statut === "en_attente" || acceptees.includes(d.id)),
  );
  const envoyees = demandes.filter((d) => d.de === moi && d.statut !== "refusee");

  return (
    <>
      <div className="segments" role="tablist" aria-label="Type de demandes">
        <button
          type="button"
          role="tab"
          id="onglet-recues"
          aria-selected={vue === "recues"}
          aria-controls="panneau-interets"
          className="segment"
          onClick={() => setVue("recues")}
        >
          Reçues
        </button>
        <button
          type="button"
          role="tab"
          id="onglet-envoyees"
          aria-selected={vue === "envoyees"}
          aria-controls="panneau-interets"
          className="segment"
          onClick={() => setVue("envoyees")}
        >
          Envoyées
        </button>
      </div>

      <div
        id="panneau-interets"
        role="tabpanel"
        aria-labelledby={vue === "recues" ? "onglet-recues" : "onglet-envoyees"}
        className="feuille-colonne"
      >
        {erreur && (
          <p className="message-erreur" role="alert">
            {erreur}
          </p>
        )}

        {chargement ? (
          <p className="note" role="status">
            Chargement…
          </p>
        ) : vue === "recues" ? (
          recues.length === 0 ? (
            <EtatVide titre="Aucune demande pour le moment">
              Quand quelqu'un manifestera son intérêt, tu pourras consulter son profil anonyme et
              choisir librement.
            </EtatVide>
          ) : (
            <>
              <div className="liste">
                {recues.map((d) => (
                  <div key={d.id} className="ligne ligne-demande">
                    <div className="avatar avatar-petit" aria-hidden="true">
                      {(d.profil?.pseudo ?? "?").charAt(0).toUpperCase()}
                    </div>
                    <div className="ligne-texte">
                      <div className="ligne-titre">{d.profil?.pseudo ?? "Profil indisponible"}</div>
                      {d.profil && <div className="ligne-recherche">Cherche : {d.profil.recherche}</div>}
                      {d.profil && <div className="ligne-detail">{d.profil.presentation}</div>}
                    </div>
                    <div className="ligne-actions">
                      {acceptees.includes(d.id) ? (
                        <LienBouton href={`/conversation/${d.id}`} pleine={false}>
                          Ouvrir la conversation
                        </LienBouton>
                      ) : (
                        <>
                          <Bouton variante="secondaire" petit onClick={() => repondre(d.id, false)}>
                            Décliner
                          </Bouton>
                          <Bouton petit onClick={() => repondre(d.id, true)}>
                            Accepter
                          </Bouton>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <p className="note">Un refus reste privé : aucun motif n'est demandé.</p>
            </>
          )
        ) : envoyees.length === 0 ? (
          <EtatVide titre="Aucune demande envoyée">
            Dans Découvrir, manifeste ton intérêt pour un profil : il apparaîtra ici.
          </EtatVide>
        ) : (
          <>
            <div className="liste">
              {envoyees.map((d) =>
                d.statut === "acceptee" ? (
                  <Link key={d.id} href={`/conversation/${d.id}`} className="ligne">
                    <div className="avatar avatar-petit" aria-hidden="true">
                      {(d.profil?.pseudo ?? "?").charAt(0).toUpperCase()}
                    </div>
                    <div className="ligne-texte">
                      <div className="ligne-titre">{d.profil?.pseudo ?? "Profil indisponible"}</div>
                      <div className="ligne-detail">Demande acceptée · ouvrir la conversation</div>
                    </div>
                    <span className="puce-statut puce-statut-ok">Acceptée</span>
                    <IconeChevron className="chevron" />
                  </Link>
                ) : (
                  <div key={d.id} className="ligne">
                    <div className="avatar avatar-petit" aria-hidden="true">
                      {(d.profil?.pseudo ?? "?").charAt(0).toUpperCase()}
                    </div>
                    <div className="ligne-texte">
                      <div className="ligne-titre">{d.profil?.pseudo ?? "Profil indisponible"}</div>
                      <div className="ligne-detail">Demande envoyée</div>
                    </div>
                    <span className="puce-statut">En attente</span>
                  </div>
                ),
              )}
            </div>
            <p className="note">
              Tant que la personne n'a pas répondu, tu peux continuer à découvrir d'autres profils.
            </p>
          </>
        )}
      </div>
    </>
  );
}