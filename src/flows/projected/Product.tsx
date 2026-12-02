import MoneyInput from "../../components/MoneyInput";
import PercentInput from "../../components/PercentInput";
import { valuePerClient } from "../../engine/projected";
import { formatMXN } from "../../lib/format";
import { effectiveInputs, stepValid, type ProjectedAction, type ProjectedState, type SalesModel } from "../../state/projected";

interface ProductProps {
  state: ProjectedState;
  onChange: (action: ProjectedAction) => void;
  onNext: () => void;
}

const MODELS: { value: SalesModel; label: string }[] = [
  { value: "project", label: "Por proyecto" },
  { value: "recurring", label: "Recurrente" },
  { value: "both", label: "Ambos" },
];
const DURATIONS = [12, 24, 36, 48];
const CYCLES = Array.from({ length: 12 }, (_, i) => i + 1);
const months = (n: number) => `${n} ${n === 1 ? "mes" : "meses"}`;

/** P2 · ¿Qué vendes? */
export default function Product({ state, onChange, onNext }: ProductProps) {
  const { inputs, model } = state;
  const showTicket = model !== "recurring";
  const showFee = model !== "project";
  const value = valuePerClient(effectiveInputs(state));
  const setInput = (key: "ticket" | "monthlyFee", v: number) => onChange({ type: "setInput", key, value: v });

  return (
    <section className="screen">
      <h1 className="screen__title">¿Qué vendes?</h1>

      <div className="field">
        <label className="field__label" htmlFor="product">Producto o servicio</label>
        <input
          id="product"
          className="field__input"
          type="text"
          maxLength={60}
          autoComplete="off"
          placeholder="Tu producto o servicio"
          value={state.product}
          onChange={(e) => onChange({ type: "setProduct", value: e.target.value })}
        />
      </div>

      <div role="radiogroup" aria-label="Cómo vendes" className="chips">
        {MODELS.map((m) => (
          <button
            key={m.value}
            type="button"
            role="radio"
            aria-checked={model === m.value}
            className="chip"
            onClick={() => onChange({ type: "setModel", model: m.value })}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="field-row">
        {showTicket && (
          <MoneyInput id="ticket" label="Ticket por proyecto" value={inputs.ticket} onChange={(v) => setInput("ticket", v)} />
        )}
        {showFee && (
          <MoneyInput id="monthly-fee" label="Fee mensual" value={inputs.monthlyFee} onChange={(v) => setInput("monthlyFee", v)} />
        )}
        {showFee && (
          <div className="field">
            <label className="field__label" htmlFor="contract-months">Duración del contrato</label>
            <select
              id="contract-months"
              className="field__select"
              value={inputs.contractMonths}
              onChange={(e) => onChange({ type: "setInput", key: "contractMonths", value: Number(e.target.value) })}
            >
              {DURATIONS.map((m) => <option key={m} value={m}>{months(m)}</option>)}
            </select>
          </div>
        )}
        {model === "both" && (
          <PercentInput
            id="recurring-share"
            label="Clientes recurrentes"
            value={inputs.recurringShare}
            onChange={(v) => onChange({ type: "setInput", key: "recurringShare", value: v })}
          />
        )}
      </div>

      <div className="field">
        <label className="field__label" htmlFor="sales-cycle">Ciclo de venta: meses hasta cerrar</label>
        <select
          id="sales-cycle"
          className="field__select"
          value={inputs.salesCycleMonths}
          onChange={(e) => onChange({ type: "setInput", key: "salesCycleMonths", value: Number(e.target.value) })}
        >
          {CYCLES.map((m) => <option key={m} value={m}>{months(m)}</option>)}
        </select>
      </div>

      <div className="summary">
        <span>Valor promedio por cliente</span>
        <strong className="summary__value" data-testid="value-per-client">{formatMXN(value)}</strong>
      </div>

      <div className="screen__footer">
        <button type="button" className="button" disabled={!stepValid(2, state)} onClick={onNext}>Siguiente</button>
      </div>
    </section>
  );
}
