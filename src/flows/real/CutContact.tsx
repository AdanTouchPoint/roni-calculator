import { cutContacts, networkBusiness } from "../../engine/real";
import { formatMXN } from "../../lib/format";
import { useCountUp } from "../../lib/useCountUp";
import type { RealState } from "../../state/real";
import NetworkView from "./NetworkView";
import "./mirror.css";

interface CutContactProps {
  real: RealState;
  /** tocar un contacto lo corta; tocar el cortado lo restaura; tocar otro cambia el corte */
  onCut: (id: string | null) => void;
  onNetworkOff: () => void;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Pantalla 08 · Cortar un contacto */
export default function CutContact({ real, onCut, onNetworkOff }: CutContactProps) {
  const cutContact = real.contacts.find((c) => c.id === real.cut) ?? null;
  const result = cutContact ? cutContacts(real.contacts, [cutContact.id]) : null;
  const lost = result?.lost ?? 0;
  const remaining = result?.remaining ?? networkBusiness(real.contacts);
  const removed = new Set(result?.removedIds ?? []);
  const lostShown = useCountUp(lost);
  const dropped = result ? result.removedIds.length - 1 : 0;

  return (
    <section className="screen">
      {cutContact ? (
        <div className="business">
          <p className="screen__eyebrow mirror__eyebrow">Sin seguimiento a {cutContact.name}</p>
          <p className="business__value business__value--loss" aria-hidden="true">−{formatMXN(lostShown)}</p>
          <p className="sr-only" data-testid="lost-total">−{formatMXN(lost)}</p>
          <p className="business__meta">
            {dropped > 0
              ? `${plural(dropped, "contacto", "contactos")} que nunca habrías conocido`
              : "No abrió a nadie más"}
          </p>
        </div>
      ) : (
        <div className="business">
          <p className="screen__eyebrow mirror__eyebrow">RONI espejo</p>
          <h1 className="screen__title">¿A quién no le habrías dado seguimiento?</h1>
          <p className="business__meta">Toca un contacto para cortarlo. Todo lo que nació de él desaparece.</p>
        </div>
      )}

      <NetworkView
        contacts={real.contacts}
        onSelect={(id) => onCut(id === real.cut ? null : id)}
        cutId={real.cut}
        removed={removed}
      />

      {cutContact && (
        <ul className="legend" aria-label="Leyenda">
          <li><span className="legend__dot legend__dot--cut" />Contacto cortado</li>
          <li><span className="legend__dot legend__dot--removed" />No existiría</li>
        </ul>
      )}

      <div className="mirror__remaining">
        <span>{cutContact ? `Tu red sin ${cutContact.name}` : "Tu red completa"}</span>
        <strong className="mirror__remaining-value" data-testid="remaining-total">{formatMXN(remaining)}</strong>
      </div>

      <div className="screen__footer screen__footer--row">
        <button type="button" className="button button--outline" disabled={!cutContact} onClick={() => onCut(null)}>
          Restaurar
        </button>
        <button type="button" className="button" onClick={onNetworkOff}>Apagar toda la red</button>
      </div>
    </section>
  );
}
