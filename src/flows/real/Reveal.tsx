import {
  annualInvestment, countByKind, introducedShare, initialsOf, mostValuable, networkBusiness, roni,
} from "../../engine/real";
import { formatMXN, formatRoni, roniNumber } from "../../lib/format";
import type { RealState } from "../../state/real";
import { realYears } from "./period";
import "./reveal.css";

interface RevealProps {
  real: RealState;
  onChain: (id: string) => void;
  onMirror: () => void;
  /** inyectable para pruebas */
  currentYear?: number;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const salesText = (projects: number, recurring: number): string => {
  const parts = [
    projects > 0 ? plural(projects, "proyecto", "proyectos") : null,
    recurring > 0 ? plural(recurring, "recurrente", "recurrentes") : null,
  ].filter(Boolean);
  return parts.length ? parts.join(" y ") : "Sin ventas todavía";
};

/** Pantalla 05 · Revelación RONI */
export default function Reveal({ real, onChain, onMirror, currentYear = new Date().getFullYear() }: RevealProps) {
  const years = realYears(real, currentYear);
  const investment = annualInvestment(real.membership, real.monthlyEvents) * years;
  const business = networkBusiness(real.contacts);
  const value = roni(business, investment);
  const introduced = Math.round(introducedShare(real.contacts) * 100);
  const direct = 100 - introduced;
  const top = mostValuable(real.contacts);

  const topText = top
    ? top.own === 0
      ? `No te compró nada. Te abrió ${plural(top.opened, "contacto", "contactos")} y ${formatMXN(top.chain)}.`
      : top.opened === 0
        ? `Te compró ${formatMXN(top.own)}.`
        : `Te compró ${formatMXN(top.own)} y te abrió ${plural(top.opened, "contacto", "contactos")}: ${formatMXN(top.chain)} en total.`
    : null;

  return (
    <section className="screen">
      <p className="screen__eyebrow">Tu RONI</p>
      <h1 className="reveal__value" aria-label={`Tu RONI: ${formatRoni(value)}`}>{formatRoni(value)}</h1>
      <p className="screen__lead">
        Por cada peso invertido en Business Republic, tu red generó {roniNumber(value)}.
      </p>

      <div className="reveal__cards">
        <div className="reveal__card">
          <span className="reveal__label">{`Inversión en ${plural(years, "año", "años")}`}</span>
          <strong className="reveal__amount" data-testid="investment">{formatMXN(investment)}</strong>
          <span className="reveal__hint">Membresía y eventos</span>
        </div>
        <div className="reveal__card">
          <span className="reveal__label">Negocio generado</span>
          <strong className="reveal__amount" data-testid="business">{formatMXN(business)}</strong>
          <span className="reveal__hint">
            {salesText(countByKind(real.contacts, "project"), countByKind(real.contacts, "recurring"))}
          </span>
        </div>
      </div>

      {business > 0 && (
        <div className="reveal__source">
          <span className="reveal__label">De dónde vino</span>
          <div className="reveal__bar" role="img" aria-label={`${direct}% de contactos directos y ${introduced}% de contactos que te presentaron`}>
            <span className="reveal__bar-direct" style={{ flexGrow: direct }}>{direct > 0 ? `${direct}%` : ""}</span>
            <span className="reveal__bar-intro" style={{ flexGrow: introduced }}>{introduced > 0 ? `${introduced}%` : ""}</span>
          </div>
          <div className="reveal__bar-legend">
            <span>Contactos directos</span>
            <span>Contactos que te presentaron</span>
          </div>
        </div>
      )}

      {top && (
        <div className="reveal__top">
          <span className="reveal__avatar" aria-hidden="true">{initialsOf(top.contact.name)}</span>
          <div>
            <strong>Contacto más valioso: {top.contact.name}</strong>
            <p>{topText}</p>
          </div>
        </div>
      )}

      <div className="screen__footer">
        {top && (
          <button type="button" className="button button--outline" onClick={() => onChain(top.contact.id)}>
            Ver la cadena de {top.contact.name}
          </button>
        )}
        <button type="button" className="button button--accent" onClick={onMirror}>
          ¿Y si no hubieras dado seguimiento?
        </button>
      </div>
    </section>
  );
}
