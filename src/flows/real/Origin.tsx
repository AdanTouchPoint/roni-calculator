import MoneyInput from "../../components/MoneyInput";
import { annualInvestment } from "../../engine/real";
import { formatMXN } from "../../lib/format";
import { ORIGINS, type RealAction, type RealState } from "../../state/real";

interface OriginProps {
  real: RealState;
  onChange: (action: RealAction) => void;
  onContinue: () => void;
  /** inyectable para pruebas */
  currentYear?: number;
}

export const MIN_YEAR = 1990;

/** Pantalla 02 · Origen e inversión */
export default function Origin({ real, onChange, onContinue, currentYear = new Date().getFullYear() }: OriginProps) {
  const annual = annualInvestment(real.membership, real.monthlyEvents);
  const yearValid = real.startYear >= MIN_YEAR && real.startYear <= currentYear;
  const canContinue = yearValid && annual > 0;

  return (
    <section className="screen">
      <h1 className="screen__title">Empecemos por el origen</h1>
      <p className="screen__lead">Todo empieza en un encuentro. ¿Dónde conociste a tu primer contacto clave?</p>

      <div role="radiogroup" aria-label="Origen del primer contacto" className="chips">
        {ORIGINS.map((origin) => (
          <button
            key={origin}
            type="button"
            role="radio"
            aria-checked={real.origin === origin}
            className="chip"
            onClick={() => onChange({ type: "setField", field: "origin", value: origin })}
          >
            {origin}
          </button>
        ))}
      </div>

      <div className="field">
        <label className="field__label" htmlFor="start-year">Año en que entraste a Business Republic</label>
        <input
          id="start-year"
          className="field__input"
          type="text"
          inputMode="numeric"
          maxLength={4}
          autoComplete="off"
          aria-invalid={!yearValid}
          aria-describedby={yearValid ? undefined : "start-year-error"}
          value={real.startYear === 0 ? "" : String(real.startYear)}
          onChange={(e) => onChange({ type: "setField", field: "startYear", value: Number(e.target.value.replace(/\D/g, "")) })}
        />
        {!yearValid && (
          <p id="start-year-error" className="field__error" role="alert">
            Escribe un año entre {MIN_YEAR} y {currentYear}.
          </p>
        )}
      </div>

      <div className="field-row">
        <MoneyInput
          id="membership"
          label="Membresía anual (MXN)"
          value={real.membership}
          onChange={(value) => onChange({ type: "setField", field: "membership", value })}
        />
        <MoneyInput
          id="monthly-events"
          label="Desayunos, cenas y sesiones al mes (MXN)"
          value={real.monthlyEvents}
          onChange={(value) => onChange({ type: "setField", field: "monthlyEvents", value })}
        />
      </div>

      <div className="summary">
        <span>Inversión anual en BR</span>
        <strong className="summary__value" data-testid="annual-investment">{formatMXN(annual)}</strong>
      </div>

      <div className="screen__footer">
        <button type="button" className="button" disabled={!canContinue} onClick={onContinue}>
          Agregar mi primer contacto
        </button>
      </div>
    </section>
  );
}
