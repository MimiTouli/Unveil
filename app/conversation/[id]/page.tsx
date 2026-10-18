import { notFound, redirect } from "next/navigation";
import { Conversation } from "@/components/Conversation";
import type { Message, ProfilPublic } from "@/lib/donnees";
import { creerClientServeur } from "@/lib/supabase/serveur";

export default async function PageConversation({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await creerClientServeur();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  // La sécurité par ligne ne renvoie la demande qu'à ses deux participants.
  const { data: interet } = await supabase
    .from("interets")
    .select("id, de, vers, statut")
    .eq("id", id)
    .maybeSingle();
  if (!interet || interet.statut !== "acceptee") notFound();

  const autreId = interet.de === user.id ? interet.vers : interet.de;

  const [{ data: autre }, { data: messages }, { data: blocage }] = await Promise.all([
    supabase
      .from("profils")
      .select("id, pseudo, presentation, recherche, precision_recherche")
      .eq("id", autreId)
      .maybeSingle(),
    supabase
      .from("messages")
      .select("id, auteur, texte, cree_le")
      .eq("interet_id", id)
      .order("cree_le", { ascending: true })
      .limit(500),
    supabase.from("blocages").select("vers").eq("de", user.id).eq("vers", autreId).maybeSingle(),
  ]);
  if (!autre) notFound();

  return (
    <Conversation
      interetId={id}
      moi={user.id}
      personne={autre as ProfilPublic}
      messagesInitiaux={(messages ?? []) as Message[]}
      bloqueInitial={Boolean(blocage)}
    />
  );
}
