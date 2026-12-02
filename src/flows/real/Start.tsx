interface StartProps {
  onOwn: () => void;
  onDemo: () => void;
}

/** Pantalla 01 · Inicio */
export default function Start({ onOwn, onDemo }: StartProps) {
  return (
    <section className="screen">
      <p className="screen__eyebrow">RONI · Return on Networking Investment</p>
      <h1 className="screen__title">¿Cuánto negocio te ha dado tu red?</h1>
      <p className="screen__lead">
        Traza, contacto por contacto, el negocio que nació de tus relaciones en Business Republic.
      </p>

      <div className="screen__footer">
        <button type="button" className="button" onClick={onOwn}>Trazar mi red</button>
        <button type="button" className="button button--outline" onClick={onDemo}>Ver un caso real (demo)</button>
        <p className="screen__note">Toma 2 minutos. Sin registro.</p>
      </div>
    </section>
  );
}
