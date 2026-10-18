import type { SVGProps } from "react";

/* Une seule famille d'icônes : trait de 1,75 px, extrémités arrondies. */
function Icone(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    />
  );
}

export function IconeDecouvrir(props: SVGProps<SVGSVGElement>) {
  return (
    <Icone {...props}>
      <circle cx="12" cy="12" r="10" />
      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
    </Icone>
  );
}

export function IconeInterets(props: SVGProps<SVGSVGElement>) {
  return (
    <Icone {...props}>
      <path d="M22 2 11 13" />
      <path d="M22 2 15 22l-4-9-9-4 20-7z" />
    </Icone>
  );
}

export function IconeMessages(props: SVGProps<SVGSVGElement>) {
  return (
    <Icone {...props}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </Icone>
  );
}

export function IconeMonEspace(props: SVGProps<SVGSVGElement>) {
  return (
    <Icone {...props}>
      <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3" />
      <path d="M1 14h6M9 8h6M17 16h6" />
    </Icone>
  );
}

export function IconeProfil(props: SVGProps<SVGSVGElement>) {
  return (
    <Icone {...props}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </Icone>
  );
}

export function IconeChevron(props: SVGProps<SVGSVGElement>) {
  return (
    <Icone {...props}>
      <path d="m9 18 6-6-6-6" />
    </Icone>
  );
}

export function IconeRetour(props: SVGProps<SVGSVGElement>) {
  return (
    <Icone {...props}>
      <path d="m15 18-6-6 6-6" />
    </Icone>
  );
}

export function IconeEnvoyer(props: SVGProps<SVGSVGElement>) {
  return (
    <Icone {...props}>
      <path d="M22 2 11 13" />
      <path d="M22 2 15 22l-4-9-9-4 20-7z" />
    </Icone>
  );
}

export function IconeCadenas(props: SVGProps<SVGSVGElement>) {
  return (
    <Icone {...props}>
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </Icone>
  );
}
