"use client";

import { useRouter } from "next/navigation";
import { IconeChevron } from "./Icons";
import { creerClient } from "@/lib/supabase/client";

/** Ligne « Se déconnecter » de la liste des réglages. */
export function BoutonDeconnexion() {
  const router = useRouter();

  async function deconnecter() {
    await creerClient().auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <button type="button" className="ligne ligne-bouton" onClick={deconnecter}>
      <div className="ligne-texte">
        <div className="ligne-titre">Se déconnecter</div>
      </div>
      <IconeChevron className="chevron" />
    </button>
  );
}
