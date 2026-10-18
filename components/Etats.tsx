import type { ReactNode } from "react";

/** Absence de résultats : l'écran explique pourquoi et propose une suite. */
export function EtatVide({
  titre,
  children,
  action,
}: {
  titre: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="etat-vide">
      <h3>{titre}</h3>
      <p>{children}</p>
      {action}
    </div>
  );
}
