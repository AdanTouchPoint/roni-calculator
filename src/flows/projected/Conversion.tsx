import Slider from "../../components/Slider";
import type { ProjectedAction, ProjectedState } from "../../state/projected";

interface ConversionProps {
  state: ProjectedState;
  onChange: (action: ProjectedAction) => void;
  onNext: () => void;
}

/** "de cada 10", con pasos de medio punto: 0.2 → 2, 0.05 → 0.5 */
const outOfTen = (rate: number) => Math.round(rate * 20) / 2;

/** P3 · ¿Qué tan bien conviertes? */
export default function Conversion({ state, onChange, onNext }: ConversionProps) {
  const { inputs } = state;
  const rate = (key: "meetingAcceptRate" | "closeRate" | "referralCloseRate") => (v: number) =>
    onChange({ type: "setInput", key, value: v / 10 });

  return (
    <section className="screen">
      <h1 className="screen__title">¿Qué tan bien conviertes?</h1>

      <Slider label="De cada 10 contactos, ¿cuántos aceptan una reunión?" value={outOfTen(inputs.meetingAcceptRate)} min={0} max={10} step={0.5} onChange={rate("meetingAcceptRate")} />
      <Slider label="De cada 10 reuniones, ¿cuántas cierras?" value={outOfTen(inputs.closeRate)} min={0} max={10} step={0.5} onChange={rate("closeRate")} />

      <hr className="divider" />
      <p className="screen__eyebrow">Efecto red</p>

      <Slider
        label="Referidos que te da cada cliente al año"
        value={inputs.referralsPerClient}
        min={0}
        max={5}
        step={0.5}
        onChange={(v) => onChange({ type: "setInput", key: "referralsPerClient", value: v })}
      />
      <Slider label="De cada 10 referidos, ¿cuántos cierras?" value={outOfTen(inputs.referralCloseRate)} min={0} max={10} step={0.5} onChange={rate("referralCloseRate")} />

      <p className="screen__note">Usa tus datos reales. Si no los tienes, parte de los valores sugeridos por Business Republic.</p>

      <div className="screen__footer">
        <button type="button" className="button" onClick={onNext}>Siguiente</button>
      </div>
    </section>
  );
}
