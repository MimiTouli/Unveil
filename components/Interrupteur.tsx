import type { InputHTMLAttributes } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "role"> & {
  titre: string;
  detail?: string;
};

/** Interrupteur oui/non, accessible au clavier et aux lecteurs d'écran. */
export function Interrupteur({ titre, detail, ...reste }: Props) {
  return (
    <label className="interrupteur">
      <span className="ligne-texte">
        <span className="ligne-titre">{titre}</span>
        {detail && <span className="ligne-detail ligne-detail-libre">{detail}</span>}
      </span>
      <input type="checkbox" role="switch" {...reste} />
      <span className="interrupteur-piste" aria-hidden="true" />
    </label>
  );
}
