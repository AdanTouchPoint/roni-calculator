import type { RealState } from "../../state/real";
import NetworkView from "./NetworkView";
import "./mirror.css";

interface MirrorIntroProps {
  real: RealState;
  onActivate: () => void;
  onBack: () => void;
}

/** Pantalla 07 · Transición al espejo */
export default function MirrorIntro({ real, onActivate, onBack }: MirrorIntroProps) {
  return (
    <section className="screen">
      <p className="screen__eyebrow mirror__eyebrow">RONI espejo · Return on Not Investing</p>
      <h1 className="screen__title">Ahora veamos lo que no existiría.</h1>
      <p className="screen__lead">
        Toca cualquier contacto al que no le hubieras dado seguimiento. Todo lo que nació de él desaparece de tu red.
      </p>

      <NetworkView contacts={real.contacts} fade />

      <div className="screen__footer">
        <button type="button" className="button" onClick={onActivate}>Activar el espejo</button>
        <button type="button" className="button button--outline" onClick={onBack}>Volver a mi RONI</button>
      </div>
    </section>
  );
}
