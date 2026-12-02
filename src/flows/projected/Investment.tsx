import MoneyInput from "../../components/MoneyInput";
import { BR_STANDARDS, type BrStandards } from "../../data/br-standards";
import { computeProjection } from "../../engine/projected";
import { formatMXN } from "../../lib/format";
import { effectiveInputs, stepValid, type ProjectedAction, type ProjectedState } from "../../state/projected";

interface InvestmentProps {
  state: ProjectedState;
  onChange: (action: ProjectedAction) => void;
  onNext: () => void;
  standards?: BrStandards;
}

/** P5 · Tu inversión en Business Republic */
export default function Investment({ state, onChange, onNext, standards = BR_STANDARDS }: InvestmentProps) {
  const { inputs } = state;
  const { model, totals, results } = computeProjection(effectiveInputs(state), standards);

  return (
    <section className="screen">
      <h1 className="screen__title">Tu inversión en Business Republic</h1>

      <div className="field-row">
        <MoneyInput
          id="membership"
          label="Membresía anual"
          value={inputs.membership}
          onChange={(value) => onChange({ type: "setInput", key: "membership", value })}
        />
        <MoneyInput
          id="events-spend"
          label="Gasto en eventos al mes"
          value={inputs.monthlyEventsSpend}
          onChange={(value) => onChange({ type: "setInput", key: "monthlyEventsSpend", value })}
        />
      </div>

      <dl className="rows">
        <div><dt>Inversión anual</dt><dd data-testid="annual-investment">{formatMXN(model.annualInvestment)}</dd></div>
        <div><dt>Inversión en 3 años</dt><dd data-testid="three-year-investment">{formatMXN(totals.investment)}</dd></div>
      </dl>

      <div className="callout">
        <p className="screen__eyebrow">Costo por reunión con un decisor</p>
        <p className="callout__value" data-testid="cost-per-meeting">{formatMXN(results.costPerMeeting)}</p>
        <p className="callout__hint">
          {formatMXN(model.annualInvestment)} al año entre {Math.round(model.meetingsPerYear)} reuniones
        </p>
      </div>

      <div className="screen__footer">
        <button type="button" className="button" disabled={!stepValid(5, state)} onClick={onNext}>Ver mi proyección</button>
      </div>
    </section>
  );
}
