import Stepper from "../../components/Stepper";
import { BR_STANDARDS, type BrStandards } from "../../data/br-standards";
import { computeProjection, type ExposureValue } from "../../engine/projected";
import { effectiveInputs, stepValid, type ProjectedAction, type ProjectedState } from "../../state/projected";

interface ExposureProps {
  state: ProjectedState;
  onChange: (action: ProjectedAction) => void;
  onNext: () => void;
  /** inyectable: mientras BR no entregue los estándares, la lectura dice «pendiente» */
  standards?: BrStandards;
}

const READING = { within: "Dentro del rango BR", below: "Debajo del rango BR", above: "Arriba del rango BR", pending: "Pendiente estándar BR" } as const;

const hint = (exposure: ExposureValue, average: number | null) =>
  !exposure.entered && average !== null
    ? `Usamos el promedio BR: ${average}`
    : READING[exposure.reading];

/** P4 · ¿Cuánta gente vas a conocer? */
export default function Exposure({ state, onChange, onNext, standards = BR_STANDARDS }: ExposureProps) {
  const { inputs } = state;
  const projection = computeProjection(effectiveInputs(state), standards);
  const { exposure, model } = projection;
  const set = (key: "eventsPerMonth" | "contactsPerEvent" | "platformMeetingsPerMonth") => (value: number) =>
    onChange({ type: "setInput", key, value });

  return (
    <section className="screen">
      <h1 className="screen__title">¿Cuánta gente vas a conocer?</h1>

      <Stepper
        label="Eventos BR al mes: desayunos, cenas, summits"
        hint={hint(exposure.eventsPerMonth, standards.eventsPerMonth.average)}
        value={inputs.eventsPerMonth ?? 0}
        max={30}
        onChange={set("eventsPerMonth")}
      />
      <Stepper
        label="Contactos nuevos por evento"
        hint={hint(exposure.contactsPerEvent, standards.contactsPerEvent.average)}
        value={inputs.contactsPerEvent ?? 0}
        max={100}
        onChange={set("contactsPerEvent")}
      />
      <Stepper
        label="Reuniones con decisores por BR Connections al mes"
        hint={hint(exposure.platformMeetingsPerMonth, standards.platformMeetingsPerMonth.average)}
        value={inputs.platformMeetingsPerMonth ?? 0}
        max={30}
        onChange={set("platformMeetingsPerMonth")}
      />

      <dl className="stats">
        <div><dd data-testid="new-contacts">{Math.round(model.newContactsPerYear)}</dd><dt>contactos nuevos al año</dt></div>
        <div><dd data-testid="meetings">{Math.round(model.meetingsPerYear)}</dd><dt>reuniones con decisores al año</dt></div>
      </dl>

      <div className="screen__footer">
        {!stepValid(4, state, standards) && (
          <p className="screen__note" role="alert">Captura al menos una fuente de reuniones: eventos o BR Connections.</p>
        )}
        <button type="button" className="button" disabled={!stepValid(4, state, standards)} onClick={onNext}>Siguiente</button>
      </div>
    </section>
  );
}
