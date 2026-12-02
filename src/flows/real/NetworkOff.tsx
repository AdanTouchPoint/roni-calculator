import { annualInvestment, countByKind, networkOff } from "../../engine/real";
import { formatMXN, roniNumber } from "../../lib/format";
import type { RealState } from "../../state/real";
import { realYears } from "./period";
import "./mirror.css";

interface NetworkOffProps {
  real: RealState;
  onCard: () => void;
  onBackToNetwork: () => void;
  /** inyectable para pruebas */
  currentYear?: number;
}

const pct = (value: number, max: number) => (max > 0 ? Math.max(4, Math.round((value / max) * 100)) : 0);

/** Pantalla 09 · Apagar toda la red */
export default function NetworkOff({ real, onCard, onBackToNetwork, currentYear = new Date().getFullYear() }: NetworkOffProps) {
  const investment = annualInvestment(real.membership, real.monthlyEvents) * realYears(real, currentYear);
  const off = networkOff(real.contacts, investment);
  const clients = countByKind(real.contacts, "project") + countByKind(real.contacts, "recurring");
  const alliances = countByKind(real.contacts, "alliance");
  const max = Math.max(off.saved, off.lost);
  const times = roniNumber(off.ratio);

  return (
    <section className="screen">
      <div className="business">
        <p className="screen__eyebrow mirror__eyebrow">Si no hubieras invertido en tu red</p>
        <p className="business__value business__value--loss" data-testid="network-off-total">−{formatMXN(off.lost)}</p>
        <p className="business__meta">en negocio que hoy no existiría</p>
      </div>

      <dl className="mirror__stats">
        <div className="mirror__stat"><dt>contactos</dt><dd>{real.contacts.length}</dd></div>
        <div className="mirror__stat"><dt>{clients === 1 ? "cliente" : "clientes"}</dt><dd>{clients}</dd></div>
        <div className="mirror__stat"><dt>{alliances === 1 ? "alianza" : "alianzas"}</dt><dd>{alliances}</dd></div>
      </dl>

      <div className="mirror__compare">
        <p className="screen__eyebrow">La comparación</p>
        <div className="mirror__bar-row">
          <div className="mirror__bar-head"><span>Lo que habrías ahorrado</span><strong data-testid="saved">{formatMXN(off.saved)}</strong></div>
          <div className="mirror__track"><span className="mirror__fill mirror__fill--saved" style={{ width: `${pct(off.saved, max)}%` }} /></div>
        </div>
        <div className="mirror__bar-row">
          <div className="mirror__bar-head"><span>Lo que habrías dejado de generar</span><strong data-testid="lost">{formatMXN(off.lost)}</strong></div>
          <div className="mirror__track"><span className="mirror__fill mirror__fill--lost" style={{ width: `${pct(off.lost, max)}%` }} /></div>
        </div>
      </div>

      <p className="mirror__verdict">
        {off.lost > 0
          ? `No invertir te habría costado ${times} ${times === "1" ? "vez" : "veces"} lo que te ahorrabas.`
          : "Todavía no hay negocio que perder."}
      </p>

      <div className="screen__footer">
        <button type="button" className="button" onClick={onCard}>Ver mi tarjeta RONI</button>
        <button type="button" className="button button--outline" onClick={onBackToNetwork}>Volver a mi red</button>
      </div>
    </section>
  );
}
