"use client";

import { useEffect, useRef } from "react";
import { creerClient } from "./supabase/client";

type Source = "interets" | "messages";

/**
 * Appelle `surChangement` quand une demande ou un message te concerne :
 * en direct (Supabase Realtime), quand on revient sur l'onglet, et à intervalle régulier (20 secondes par défaut)
 * en secours si le direct n'est pas disponible.
 */
export function useChangements(
  nom: string,
  sources: Source[],
  surChangement: () => void,
  intervalleMs = 20000,
) {
  const rappel = useRef(surChangement);
  rappel.current = surChangement;
  const cle = sources.join(",");

  useEffect(() => {
    const supabase = creerClient();
    let actif = true;
    let canal: ReturnType<typeof supabase.channel> | null = null;
    const declencher = () => rappel.current();

    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !actif) return;
      let c = supabase.channel(`${nom}-${user.id}`);
      for (const source of cle.split(",") as Source[]) {
        if (source === "interets") {
          // La sécurité par ligne ne livre que les lignes que tu as le droit de voir.
          c = c
            .on("postgres_changes", { event: "*", schema: "public", table: "interets", filter: `vers=eq.${user.id}` }, declencher)
            .on("postgres_changes", { event: "*", schema: "public", table: "interets", filter: `de=eq.${user.id}` }, declencher);
        } else {
          c = c.on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, declencher);
        }
      }
      canal = c.subscribe();
    })();

    const auRetour = () => {
      if (document.visibilityState === "visible") declencher();
    };
    document.addEventListener("visibilitychange", auRetour);
    const minuteur = window.setInterval(auRetour, intervalleMs);

    return () => {
      actif = false;
      document.removeEventListener("visibilitychange", auRetour);
      window.clearInterval(minuteur);
      if (canal) supabase.removeChannel(canal);
    };
  }, [nom, cle, intervalleMs]);
}