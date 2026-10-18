"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { ComponentType, SVGProps } from "react";
import {
  IconeDecouvrir,
  IconeInterets,
  IconeMessages,
  IconeMonEspace,
  IconeProfil,
} from "./Icons";
import { creerClient } from "@/lib/supabase/client";
import { useChangements } from "@/lib/useChangements";

type Destination = {
  href: string;
  libelle: string;
  Icone: ComponentType<SVGProps<SVGSVGElement>>;
  /** Nombre de nouveautés affichées en pastille. */
  badge?: number;
  /** Texte lu par les lecteurs d'écran pour le badge. */
  badgeLibelle?: string;
};

type Compteurs = { demandes: number; messages: number };

/** Barre d'onglets en bas de l'appli, avec pastilles mises à jour en direct. */
export function Navigation({ initial = { demandes: 0, messages: 0 } }: { initial?: Compteurs }) {
  const chemin = usePathname();
  const [compteurs, setCompteurs] = useState<Compteurs>(initial);

  const actualiser = useCallback(async () => {
    const { data } = await creerClient().rpc("compteurs");
    const ligne = Array.isArray(data) ? data[0] : data;
    if (ligne) setCompteurs({ demandes: ligne.demandes ?? 0, messages: ligne.messages ?? 0 });
  }, []);

  // À chaque changement d'écran, puis dès qu'une demande ou un message arrive.
  useEffect(() => {
    actualiser();
  }, [chemin, actualiser]);

  // Dès qu'une demande ou un message arrive (en direct, ou au plus tard après quelques secondes).
  useChangements("compteurs", ["interets", "messages"], actualiser, 10000);

  const destinations: Destination[] = [
    { href: "/decouvrir", libelle: "Découvrir", Icone: IconeDecouvrir },
    {
      href: "/interets",
      libelle: "Intérêts",
      Icone: IconeInterets,
      badge: compteurs.demandes,
      badgeLibelle: compteurs.demandes > 1 ? "nouvelles demandes" : "nouvelle demande",
    },
    {
      href: "/messages",
      libelle: "Messages",
      Icone: IconeMessages,
      badge: compteurs.messages,
      badgeLibelle: compteurs.messages > 1 ? "messages non lus" : "message non lu",
    },
    { href: "/mon-espace", libelle: "Mon espace", Icone: IconeMonEspace },
    { href: "/profil", libelle: "Profil", Icone: IconeProfil },
  ];

  return (
    <nav className="onglets-barre" aria-label="Navigation principale">
      <ul className="onglets-liste">
        {destinations.map(({ href, libelle, Icone, badge, badgeLibelle }) => {
          const actif = chemin === href || chemin.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link href={href} className="onglet" aria-current={actif ? "page" : undefined}>
                <Icone />
                <span>{libelle}</span>
                {badge ? (
                  <span className="badge">
                    {badge}
                    <span className="sr-only"> {badgeLibelle}</span>
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}