import type { InputHTMLAttributes } from "react";

type ChampProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  id: string;
  label: string;
  aide?: string;
  /** Message d'erreur affiché près du champ concerné. */
  erreur?: string;
  /** Message de validation (champ correctement rempli). */
  valide?: string;
};

/** Champ de formulaire : états normal, sélectionné (focus), invalide et validé. */
export function Champ({ id, label, aide, erreur, valide, ...reste }: ChampProps) {
  const idAide = aide ? `${id}-aide` : undefined;
  const idMessage = erreur || valide ? `${id}-message` : undefined;
  const decrit = [idAide, idMessage].filter(Boolean).join(" ") || undefined;
  const etat = erreur ? "champ-invalide" : valide ? "champ-valide" : "";

  return (
    <div className={`champ ${etat}`}>
      <label htmlFor={id}>{label}</label>
      {aide && (
        <span id={idAide} className="champ-aide">
          {aide}
        </span>
      )}
      <input id={id} aria-invalid={erreur ? true : undefined} aria-describedby={decrit} {...reste} />
      {erreur && (
        <span id={idMessage} className="champ-message-erreur" role="alert">
          {erreur}
        </span>
      )}
      {valide && !erreur && (
        <span id={idMessage} className="champ-message-valide">
          {valide}
        </span>
      )}
    </div>
  );
}
