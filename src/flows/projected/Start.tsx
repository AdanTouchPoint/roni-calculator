import { CASE_CONTACTS } from "../../data/case";
import NetworkView from "../real/NetworkView";

/** P1 · Inicio */
export default function Start({ onNext }: { onNext: () => void }) {
  return (
    <section className="screen">
      <p className="screen__eyebrow">RONI proyectado · Nuevos miembros</p>
      <h1 className="screen__title">¿Cuánto podría generarte tu red en Business Republic?</h1>
      <p className="screen__lead">
        Con tu producto, tu conversión y la gente que puedes conocer en eventos y plataformas BR, proyectamos tu retorno a 3 años.
      </p>

      {/* Ilustración: una red vacía que se enciende; no son datos del prospecto */}
      <NetworkView contacts={CASE_CONTACTS} light />

      <div className="screen__footer">
        <button type="button" className="button" onClick={onNext}>Proyectar mi RONI</button>
        <p className="screen__note">4 pasos. Toma 3 minutos.</p>
      </div>
    </section>
  );
}
