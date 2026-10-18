export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseCle = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** Vrai si les deux variables d'environnement Supabase sont renseignées. */
export const supabaseConfigure = Boolean(supabaseUrl && supabaseCle);
