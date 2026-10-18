import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variante = "primaire" | "secondaire" | "contour-clair";

function classes(variante: Variante, pleine?: boolean, petit?: boolean) {
  return ["btn", `btn-${variante}`, pleine ? "btn-plein" : "", petit ? "btn-petit" : ""]
    .filter(Boolean)
    .join(" ");
}

type BoutonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: Variante;
  pleine?: boolean;
  petit?: boolean;
  /** Affiche un indicateur de chargement et bloque les clics répétés. */
  chargement?: boolean;
  children: ReactNode;
};

/** Bouton : états normal, survol, appui, chargement et désactivé. */
export function Bouton({
  variante = "primaire",
  pleine = false,
  petit = false,
  chargement = false,
  disabled = false,
  children,
  type = "button",
  ...reste
}: BoutonProps) {
  return (
    <button
      type={type}
      className={classes(variante, pleine, petit)}
      disabled={disabled || chargement}
      aria-busy={chargement || undefined}
      {...reste}
    >
      {chargement && <span className="btn-chargement" aria-hidden="true" />}
      <span>{chargement ? "Chargement…" : children}</span>
    </button>
  );
}

type LienBoutonProps = {
  href: string;
  variante?: Variante;
  pleine?: boolean;
  children: ReactNode;
};

/** Lien qui ressemble à un bouton, pour passer d'un écran à l'autre. */
export function LienBouton({ href, variante = "primaire", pleine = true, children }: LienBoutonProps) {
  return (
    <Link href={href} className={classes(variante, pleine)}>
      {children}
    </Link>
  );
}
