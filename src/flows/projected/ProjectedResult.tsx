import { useState } from "react";
import { BR_STANDARDS, type BrStandards } from "../../data/br-standards";
import { computeProjection, scenarioProjection } from "../../engine/projected";
import { formatMXN, formatRoni, roniNumber } from "../../lib/format";
import { effectiveInputs, type ProjectedState } from "../../state/projected";
import "./projected.css";

interface ProjectedResultProps {
  state: ProjectedState;
  onWait: () => void;
  standards?: BrStandards;
}

const SCENARIOS = [
  { name: "conservative", label: "Conservador" },
  { name: "base", label: "Base" },
  { name: "optimistic", label: "Optimista" },
] as const;

/** P7 · RONI proyectado */
export default function ProjectedResult({ state, onWait, standards = BR_STANDARDS }: ProjectedResultProps) {
  const [scenario, setScenario] = useState<(typeof SCENARIOS)[number]["name"]>("base");
  const inputs = effectiveInputs(state);
  const base = computeProjection(inputs, standards);
  const chosen = base.scenarios.find((s) => s.name === scenario)!;
  const projection = scenarioProjection(inputs, standards, chosen.factor);
  const maxYear = Math.max(...projection.years.map((y) => y.business));
  const { results } = projection;
  const clientsToCover = Math.max(1, Math.ceil(results.clientsToBreakEven));

  return (
    <section className="screen">
      <p className="screen__eyebrow">Tu RONI proyectado</p>
      <h1 className="reveal__value" aria-label={`Tu RONI proyectado: ${formatRoni(results.roni)}`}>{formatRoni(results.roni)}</h1>
      <p className="screen__lead">
        Por cada peso invertido en Business Republic, tu red podría generar {roniNumber(results.roni)} en 3 años.
      </p>

      <div className="year-bars">
        {projection.years.map((y, i) => (
          <div className="year-bars__row" key={i}>
            <div className="year-bars__head">
              <span>Año {i + 1}</span>
              <strong data-testid={`year-${i + 1}`}>{formatMXN(y.business)}</strong>
            </div>
            <div className="mirror__track">
              <span className="mirror__fill year-bars__fill" style={{ width: `${maxYear > 0 ? Math.max(3, Math.round((y.business / maxYear) * 100)) : 0}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="reveal__cards">
        <div className="reveal__card">
          <strong className="reveal__amount" data-testid="break-even">
            {results.breakEvenMonth > 0 ? `Mes ${results.breakEvenMonth}` : "Sin equilibrio"}
          </strong>
          <span className="reveal__hint">
            {results.breakEvenMonth > 0 ? "recuperas tu inversión del año" : "sin clientes no se recupera la inversión"}
          </span>
        </div>
        <div className="reveal__card">
          <strong className="reveal__amount" data-testid="clients-to-cover">
            {results.breakEvenMonth > 0 ? `${clientsToCover} ${clientsToCover === 1 ? "cliente" : "clientes"}` : "—"}
          </strong>
          <span className="reveal__hint">paga tu inversión anual</span>
        </div>
      </div>

      <div role="radiogroup" aria-label="Escenario" className="scenarios">
        {SCENARIOS.map((s) => {
          const sc = base.scenarios.find((x) => x.name === s.name)!;
          return (
            <button key={s.name} type="button" role="radio" aria-checked={scenario === s.name} className="scenarios__option" onClick={() => setScenario(s.name)}>
              <span>{s.label}</span>
              <strong>{formatRoni(sc.roni)}</strong>
            </button>
          );
        })}
      </div>

      <div className="screen__footer">
        <button type="button" className="button button--accent" onClick={onWait}>¿Y si esperas?</button>
      </div>
    </section>
  );
}
