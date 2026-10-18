import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseCle, supabaseUrl } from "./config";

/** Client Supabase pour les pages et routes côté serveur. */
export async function creerClientServeur() {
  const magasin = await cookies();

  return createServerClient(supabaseUrl!, supabaseCle!, {
    cookies: {
      getAll() {
        return magasin.getAll();
      },
      setAll(cookiesAEcrire) {
        try {
          cookiesAEcrire.forEach(({ name, value, options }) => magasin.set(name, value, options));
        } catch {
          // Appelé depuis un composant serveur : le middleware rafraîchit déjà la session.
        }
      },
    },
  });
}
