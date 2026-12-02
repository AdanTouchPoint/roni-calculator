import { generations, networkBusiness } from "../../engine/real";
import { formatMXN } from "../../lib/format";
import { useCountUp } from "../../lib/useCountUp";
import type { RealState } from "../../state/real";
import NetworkView from "./NetworkView";

interface NetworkScreenProps {
  real: RealState;
  onAdd: () => void;
  onReveal: () => void;
  onSelect: (id: string) => void;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Pantalla 04 · La red crece */
export default function NetworkScreen({ real, onAdd, onReveal, onSelect }: NetworkScreenProps) {
  const total = networkBusiness(real.contacts);
  const animated = useCountUp(total);
  const gens = generations(real.contacts);

  return (
    <section className="screen">
      <div className="business">
        <p className="screen__eyebrow">Negocio generado por tu red</p>
        <p className="business__value" aria-hidden="true">{formatMXN(animated)}</p>
        <p className="sr-only" data-testid="business-total">{formatMXN(total)}</p>
        <p className="business__meta">
          {plural(real.contacts.length, "contacto", "contactos")} · {plural(gens, "generación", "generaciones")} · desde {real.startYear}
        </p>
      </div>

      <NetworkView contacts={real.contacts} onSelect={onSelect} />

      <ul className="legend" aria-label="Leyenda">
        <li><span className="legend__dot legend__dot--g1" />Directo</li>
        <li><span className="legend__dot legend__dot--g2" />2º grado</li>
        <li><span className="legend__dot legend__dot--g3" />3º grado</li>
      </ul>
      <p className="screen__note">Tamaño del círculo = monto del negocio. Toca un contacto para ver su cadena.</p>

      <div className="screen__footer screen__footer--row">
        <button type="button" className="button button--outline" onClick={onAdd}>+ Contacto</button>
        <button type="button" className="button" disabled={real.contacts.length === 0} onClick={onReveal}>Ver mi RONI</button>
      </div>
    </section>
  );
}
