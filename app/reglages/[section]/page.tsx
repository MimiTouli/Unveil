import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EnTete } from "@/components/EnTete";
import { PageReglage } from "@/components/PageReglage";
import { sections } from "@/lib/reglages";

type Props = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  const s = sections.find((x) => x.id === section);
  return { title: s?.titre ?? "Réglages" };
}

export default async function Reglage({ params }: Props) {
  const { section } = await params;
  const s = sections.find((x) => x.id === section);
  if (!s) notFound();

  return (
    <main id="contenu" className="ecran">
      <EnTete titre={s.titre} sousTitre={s.intro} retour="/profil" />
      <div className="feuille feuille-colonne">
        <PageReglage section={s.id} />
      </div>
    </main>
  );
}
