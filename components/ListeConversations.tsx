"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LienBouton } from "./Button";
import { EtatVide } from "./Etats";
import { IconeChevron } from "./Icons";
import { formaterHeure } from "@/lib/donnees";
import { creerClient } from "@/lib/supabase/client";
import { useChangements } from "@/lib/useChangements";

type Ligne = {
  interet_id: string;
  pseudo: string;
  dernier_texte: string | null;
  dernier_le: string | null;
  non_lus: number;
};

/** « Messages » : les conversations ouvertes après acceptation. */
export function ListeConversations() {
  const [lignes, setLignes] = useState<Ligne[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);

  const charger = useCallback(async () => {
    const { data, error } = await creerClient().rpc("mes_conversations");
    if (error) setErreur(true);
    else {
      setErreur(false);
      setLignes((data ?? []) as Ligne[]);
    }
    setChargement(false);
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  // Nouveau message ou nouvelle conversation : la liste se met à jour.
  useChangements("liste-conversations", ["messages", "interets"], charger);

  if (chargement) {
    return (
      <p className="note" role="status">
        Chargement…
      </p>
    );
  }

  if (erreur) {
    return (
      <p className="message-erreur" role="alert">
        Impossible de charger tes conversations. Réessaie dans un instant.
      </p>
    );
  }

  if (lignes.length === 0) {
    return (
      <EtatVide
        titre="Aucune conversation"
        action={<LienBouton href="/decouvrir" pleine={false}>Découvrir des profils</LienBouton>}
      >
        La messagerie s'ouvre uniquement après l'acceptation d'une demande, par les deux personnes.
      </EtatVide>
    );
  }

  return (
    <div className="liste">
      {lignes.map((l) => (
        <Link key={l.interet_id} href={`/conversation/${l.interet_id}`} className="ligne">
          <div className="avatar avatar-petit" aria-hidden="true">
            {l.pseudo.charAt(0).toUpperCase()}
          </div>
          <div className="ligne-texte">
            <div className="ligne-titre">{l.pseudo}</div>
            <div className={`ligne-detail${l.non_lus > 0 ? " ligne-detail-fort" : ""}`}>
              {l.dernier_texte ?? "Dites-vous bonjour !"}
            </div>
          </div>
          <div className="ligne-fin">
            {l.dernier_le && <span className="ligne-heure">{formaterHeure(l.dernier_le)}</span>}
            {l.non_lus > 0 ? (
              <span className="badge-rond">
                {l.non_lus}
                <span className="sr-only"> non lus</span>
              </span>
            ) : (
              <IconeChevron className="chevron" />
            )}
          </div>
        </Link>
      ))}
    </div>
  );
}