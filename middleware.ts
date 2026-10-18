import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseCle, supabaseConfigure, supabaseUrl } from "@/lib/supabase/config";

/** Écrans réservés aux personnes connectées. */
const protegees = [
  "/decouvrir",
  "/interets",
  "/messages",
  "/mon-espace",
  "/profil",
  "/conversation",
  "/reglages",
  "/nouveau-mot-de-passe",
];

/** Écrans d'entrée : inutiles si on est déjà connecté. */
const entree = ["/", "/inscription", "/connexion", "/mot-de-passe-oublie"];

function commencePar(chemin: string, prefixes: string[]) {
  return prefixes.some((p) => chemin === p || chemin.startsWith(`${p}/`));
}

export async function middleware(request: NextRequest) {
  const chemin = request.nextUrl.pathname;

  // Sans clés Supabase, on explique quoi faire au lieu d'afficher une erreur.
  if (!supabaseConfigure) {
    if (chemin === "/configuration") return NextResponse.next();
    return NextResponse.redirect(new URL("/configuration", request.url));
  }

  let reponse = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl!, supabaseCle!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesAEcrire) {
        cookiesAEcrire.forEach(({ name, value }) => request.cookies.set(name, value));
        reponse = NextResponse.next({ request });
        cookiesAEcrire.forEach(({ name, value, options }) => reponse.cookies.set(name, value, options));
      },
    },
  });

   const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session ? true : null;

  const rediriger = (vers: string) => {
    const redirection = NextResponse.redirect(new URL(vers, request.url));
    reponse.cookies.getAll().forEach((c) => redirection.cookies.set(c));
    return redirection;
  };

  if (!user && commencePar(chemin, protegees)) return rediriger("/connexion");
  if (user && commencePar(chemin, entree)) return rediriger("/decouvrir");

  return reponse;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
