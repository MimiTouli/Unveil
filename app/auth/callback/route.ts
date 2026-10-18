import { NextResponse, type NextRequest } from "next/server";
import { creerClientServeur } from "@/lib/supabase/serveur";

/** Retour depuis le lien reçu par e-mail (confirmation du compte ou nouveau mot de passe). */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const suite = searchParams.get("suite");
  // On n'accepte que des adresses internes, pour éviter les redirections vers un autre site.
  const destination = suite && suite.startsWith("/") && !suite.startsWith("//") ? suite : "/profil";

  if (code) {
    const supabase = await creerClientServeur();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${destination}`);
  }

  return NextResponse.redirect(`${origin}/connexion?erreur=lien`);
}
