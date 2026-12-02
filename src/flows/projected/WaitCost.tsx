import { BR_STANDARDS, type BrStandards } from "../../data/br-standards";
import { computeProjection } from "../../engine/projected";
import { formatMXN, roniNumber } from "../../lib/format";
import { effectiveInputs, type ProjectedState } from "../../state/projected";
import "../real/mirror.css";

interface WaitCostProps {
  state: ProjectedState;
  onPlan: () => void;
  standards?: BrStandards;
}

/** P8 · Costo de esperar (RONI espejo proyectado) */
export default function WaitCost({ state, onPlan, standards = BR_STANDARDS }: WaitCostProps) {
  const { mirror } = computeProjection(effectiveInputs(state), standards);
  const times = roniNumber(mirror.ratio);

  return (
    <section className="screen">
      <p className="screen__eyebrow mirror__eyebrow">RONI espejo · El costo de esperar</p>
      <h1 className="screen__title">Cada mes sin entrar a Business Republic</h1>
      <p className="business__value business__value--loss" data-testid="cost-per-month">−{formatMXN(mirror.costPerMonth)}</p>
      <p className="screen__lead">
        {mirror.costPerMonth > 0
          ? "Es lo que generarían los contactos que no vas a conocer este mes, incluidos los clientes que ellos te referirían."
          : "Con estos supuestos todavía no hay negocio que perder. Ajusta tu conversión o tu exposición."}
      </p>

      <div className="mirror__panel">
        <p className="mirror__panel-row">
          <span>Cada día que esperas</span>
          <strong className="business__value--loss" data-testid="cost-per-day">−{formatMXN(mirror.costPerDay)}</strong>
        </p>
      </div>

      <div className="mirror__panel">
        <p className="mirror__panel-row">
          <span>Ahorras en 3 años</span>
          <strong data-testid="saved-3y">{formatMXN(mirror.saved)}</strong>
        </p>
        <p className="mirror__panel-row">
          <span>Dejas de generar</span>
          <strong className="business__value--loss" data-testid="lost-3y">{formatMXN(mirror.lostBusiness)}</strong>
        </p>
      </div>

      {mirror.lostBusiness > 0 && (
        <p className="mirror__verdict">
          No invertir te costaría {times} {times === "1" ? "vez" : "veces"} lo que ahorras.
        </p>
      )}

      <div className="screen__footer">
        <button type="button" className="button" onClick={onPlan}>Ver mi plan para recuperar la inversión</button>
      </div>
    </section>
  );
}
