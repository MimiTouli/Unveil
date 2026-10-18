"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Bouton } from "./Button";
import { EnTete } from "./EnTete";
import { IconeEnvoyer } from "./Icons";
import { formaterHeure } from "@/lib/donnees";
import type { Message, ProfilPublic } from "@/lib/donnees";
import { creerClient } from "@/lib/supabase/client";
import { useChangements } from "@/lib/useChangements";

const motifs = [
  { valeur: "harcelement", libelle: "Harcèlement ou propos déplacés" },
  { valeur: "faux_profil", libelle: "Faux profil" },
  { valeur: "contenu_inapproprie", libelle: "Contenu inapproprié" },
  { valeur: "mineur", libelle: "Cette personne semble mineure" },
  { valeur: "autre", libelle: "Autre raison" },
];

/* Exemples de suggestions : l'IA n'est pas encore connectée. */
const suggestions = [
  {
    libelle: "Trouver une réponse",
    texte: "Merci pour ton message ! Dis-moi, qu'est-ce qui te plaît le plus en ce moment ?",
  },
  {
    libelle: "Trouver un sujet",
    texte: "Si tu pouvais partir demain n'importe où, tu irais où ?",
  },
  {
    libelle: "Exprimer mes attentes",
    texte: "Pour moi, l'important, c'est d'avancer à un rythme où chacun se sent à l'aise.",
  },
  {
    libelle: "Imaginer une sortie",
    texte: "Ça te dirait un café ou une balade, un de ces jours ?",
  },
];

type Props = {
  interetId: string;
  moi: string;
  personne: ProfilPublic;
  messagesInitiaux: Message[];
  bloqueInitial: boolean;
};

/** Conversation anonyme : messages en direct, aide facultative, signalement et blocage. */
export function Conversation({ interetId, moi, personne, messagesInitiaux, bloqueInitial }: Props) {
  const [messages, setMessages] = useState<Message[]>(messagesInitiaux);
  const [brouillon, setBrouillon] = useState("");
  const [aideOuverte, setAideOuverte] = useState(false);
  const [signalementOuvert, setSignalementOuvert] = useState(false);
  const [signale, setSignale] = useState(false);
  const [bloque, setBloque] = useState(bloqueInitial);
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const fin = useRef<HTMLDivElement>(null);

  function ajouter(m: Message) {
    setMessages((liste) => (liste.some((x) => x.id === m.id) ? liste : [...liste, m]));
  }

  // Les messages de l'autre personne sont marqués comme lus à l'ouverture et à leur arrivée.
  useEffect(() => {
    // Les requêtes Supabase ne partent que lorsqu'on les attend : d'où le .then().
    creerClient().rpc("marquer_lus", { demande: interetId }).then(() => {});
  }, [interetId]);

  // Les nouveaux messages de l'autre personne arrivent en direct.
  useEffect(() => {
    const supabase = creerClient();
    const canal = supabase
      .channel(`messages-${interetId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `interet_id=eq.${interetId}` },
                (payload: { new: unknown }) => {
          const m = payload.new as Message;
          ajouter(m);
          if (m.auteur !== moi) supabase.rpc("marquer_lus", { demande: interetId }).then(() => {});
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(canal);
    };
  }, [interetId, moi]);

  // Secours : si le direct n'est pas disponible, les messages manquants sont récupérés toutes les 5 secondes.
  const recharger = useCallback(async () => {
    const { data } = await creerClient()
      .from("messages")
      .select("id, auteur, texte, cree_le")
      .eq("interet_id", interetId)
      .order("cree_le", { ascending: true })
      .limit(500);
    if (!data) return;
    setMessages((liste) => {
      const connus = new Set(liste.map((m) => m.id));
      const nouveaux = (data as Message[]).filter((m) => !connus.has(m.id));
      if (nouveaux.length === 0) return liste;
      if (nouveaux.some((m) => m.auteur !== moi)) {
        creerClient().rpc("marquer_lus", { demande: interetId }).then(() => {});
      }
      return [...liste, ...nouveaux].sort((a, b) => a.cree_le.localeCompare(b.cree_le));
    });
  }, [interetId, moi]);

  useChangements("conversation", ["messages"], recharger, 5000);

  useEffect(() => {
    fin.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const texte = brouillon.trim();
    if (!texte || envoi) return;
    setEnvoi(true);
    setErreur("");
    const { data, error } = await creerClient()
      .from("messages")
      .insert({ interet_id: interetId, auteur: moi, texte })
      .select("id, auteur, texte, cree_le")
      .single();
    setEnvoi(false);
    if (error || !data) {
      setErreur("Ton message n'a pas pu être envoyé. Il est toujours dans la zone de saisie.");
      return;
    }
    ajouter(data as Message);
    setBrouillon("");
    setAideOuverte(false);
  }

  async function bloquer() {
    const ok = window.confirm(
      "Bloquer cette personne ? Elle ne pourra plus te contacter et ne sera pas prévenue.",
    );
    if (!ok) return;
    const { error } = await creerClient().from("blocages").insert({ de: moi, vers: personne.id });
    if (error) setErreur("Le blocage n'a pas pu être enregistré. Réessaie.");
    else setBloque(true);
  }

  async function signaler(motif: string) {
    setErreur("");
    const { error } = await creerClient()
      .from("signalements")
      .insert({ de: moi, vers: personne.id, interet_id: interetId, motif });
    setSignalementOuvert(false);
    if (error) setErreur("Le signalement n'a pas pu être envoyé. Réessaie.");
    else setSignale(true);
  }

  return (
    <main id="contenu" className="ecran">
      <EnTete titre={personne.pseudo} sousTitre={`Cherche : ${personne.recherche.toLowerCase()}`} retour="/messages" />

      <div className="feuille conversation-fil" role="log" aria-label={`Conversation avec ${personne.pseudo}`}>
        {messages.length === 0 && (
          <p className="note-fil">Vous pouvez vous écrire. Prenez le temps de faire connaissance.</p>
        )}

        {messages.map((m) => (
          <div key={m.id} className={`bulle ${m.auteur === moi ? "bulle-moi" : "bulle-autre"}`}>
            {m.texte}
            <span className="bulle-heure">{formaterHeure(m.cree_le)}</span>
          </div>
        ))}

        {signale && (
          <p className="note-fil">
            Merci. Ton signalement a été transmis à l'équipe de modération.
          </p>
        )}
        {bloque && (
          <p className="note-fil">Tu as bloqué cette personne. Elle ne peut plus te contacter.</p>
        )}
        <div ref={fin} />
      </div>

      {!bloque && (
        <div className="composeur">
          {aideOuverte && (
            <section className="aide-ia" aria-label="Aide pour répondre">
              <div className="aide-ia-entete">
                <strong>Ton copilote</strong>
                <span>Aide privée · Aucun envoi automatique</span>
              </div>
              <p className="aide-ia-texte">
                De quoi as-tu besoin ? Ces suggestions sont des exemples : l'IA n'est pas encore
                connectée. Tu peux les modifier avant d'envoyer.
              </p>
              <div className="puces">
                {suggestions.map((s) => (
                  <button
                    key={s.libelle}
                    type="button"
                    className="puce"
                    onClick={() => setBrouillon(s.texte)}
                  >
                    {s.libelle}
                  </button>
                ))}
              </div>
              <button type="button" className="puce" onClick={() => setAideOuverte(false)}>
                Fermer l'assistant
              </button>
            </section>
          )}

          <div className="puces">
            {!aideOuverte && (
              <button type="button" className="puce puce-violet" onClick={() => setAideOuverte(true)}>
                M'aider à répondre
              </button>
            )}
            <button type="button" className="puce" disabled={signale} onClick={() => setSignalementOuvert(true)}>
              Signaler
            </button>
            <button type="button" className="puce" onClick={bloquer}>
              Bloquer
            </button>
          </div>

          {erreur && (
            <p className="message-erreur" role="alert">
              {erreur}
            </p>
          )}

          <form className="composeur-ligne" onSubmit={envoyer}>
            <label htmlFor="message" className="sr-only">
              Ton message
            </label>
            <input
              id="message"
              name="message"
              type="text"
              autoComplete="off"
              placeholder="Écris ton message…"
              maxLength={2000}
              value={brouillon}
              onChange={(e) => setBrouillon(e.target.value)}
            />
            <button type="submit" className="bouton-envoyer" aria-label="Envoyer le message" disabled={envoi}>
              <IconeEnvoyer />
            </button>
          </form>
        </div>
      )}

      {signalementOuvert && (
        <div className="fenetre-fond" onClick={() => setSignalementOuvert(false)}>
          <div
            className="fenetre"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titre-signalement"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="titre-signalement">Signaler cette personne</h2>
            <p className="texte-doux">Ton signalement est confidentiel. Choisis la raison :</p>
            <div className="fenetre-actions fenetre-colonne">
              {motifs.map((m) => (
                <Bouton key={m.valeur} variante="secondaire" onClick={() => signaler(m.valeur)}>
                  {m.libelle}
                </Bouton>
              ))}
              <Bouton variante="secondaire" onClick={() => setSignalementOuvert(false)}>
                Annuler
              </Bouton>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}