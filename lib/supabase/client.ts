import { createBrowserClient } from "@supabase/ssr";
import { supabaseCle, supabaseUrl } from "./config";

function construire() {
  return createBrowserClient(supabaseUrl!, supabaseCle!);
}

type ClientNavigateur = ReturnType<typeof construire>;

let client: ClientNavigateur | null = null;

/** Client Supabase pour les composants du navigateur (un seul exemplaire partagé). */
export function creerClient(): ClientNavigateur {
  if (client) return client;
  const c = construire();

  // getUser() interroge le serveur Supabase à chaque appel (plusieurs centaines de millisecondes).
  // Côté navigateur, la session locale suffit pour connaître l'identifiant : les données restent
  // protégées par la sécurité par ligne, vérifiée par Supabase à chaque requête.
  const getUserServeur = c.auth.getUser.bind(c.auth);
  c.auth.getUser = (async (jwt?: string) => {
    if (jwt) return getUserServeur(jwt);
    const {
      data: { session },
      error,
    } = await c.auth.getSession();
    return { data: { user: session?.user ?? null }, error };
  }) as unknown as typeof c.auth.getUser;

  client = c;
  return c;
}