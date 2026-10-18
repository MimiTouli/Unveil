type Props = {
  id: string;
  label: string;
  aide?: string;
  valeur: string;
  onChange: (valeur: string) => void;
  /** Plafond provisoire : le chiffre définitif sera décidé lors de la conception. */
  max?: number;
  /** Zone plus courte, pour les précisions. */
  petite?: boolean;
};

/** Zone de texte avec compteur de caractères. */
export function ZoneTexte({ id, label, aide, valeur, onChange, max = 500, petite = false }: Props) {
  const idAide = aide ? `${id}-aide` : undefined;
  const decrit = [idAide, `${id}-compteur`].filter(Boolean).join(" ");

  return (
    <div className="champ">
      <label htmlFor={id}>{label}</label>
      {aide && (
        <span id={idAide} className="champ-aide">
          {aide}
        </span>
      )}
      <textarea
        id={id}
        name={id}
        className={petite ? "zone-petite" : undefined}
        rows={petite ? 3 : 5}
        maxLength={max}
        value={valeur}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={decrit}
      />
      <span id={`${id}-compteur`} className="champ-compteur">
        {valeur.length} / {max} caractères
      </span>
    </div>
  );
}
