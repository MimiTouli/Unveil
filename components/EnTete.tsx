import Link from "next/link";
import type { ReactNode } from "react";
import { IconeRetour } from "./Icons";

type Props = {
  titre: string;
  sousTitre?: ReactNode;
  /** Si renseigné, affiche une flèche de retour vers cette adresse. */
  retour?: string;
};

/** En-tête foncé d'un écran, au-dessus de la feuille claire. */
export function EnTete({ titre, sousTitre, retour }: Props) {
  return (
    <header className="ecran-entete">
      <div className="ecran-entete-ligne">
        {retour && (
          <Link href={retour} className="bouton-retour" aria-label="Retour">
            <IconeRetour />
          </Link>
        )}
        <h1 className="ecran-titre">{titre}</h1>
      </div>
      {sousTitre && <p className="ecran-sous-titre">{sousTitre}</p>}
    </header>
  );
}
