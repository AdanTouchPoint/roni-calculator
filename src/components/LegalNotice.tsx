import { useEffect, useId, useRef, useState } from "react";
import { BR_CONFIG } from "../data/br-config";
import { LEGAL } from "../data/legal";
import "./legal.css";

interface LegalNoticeProps {
  onAccept: () => void;
  /** enlace al aviso completo; inyectable para pruebas */
  privacyUrl?: string;
}

/**
 * Aviso de privacidad de la primera pantalla. No recoge ningún dato: solo pide confirmar que se leyó.
 * No se puede cerrar sin aceptar (ni con Escape ni tocando fuera) y no guarda nada en el dispositivo.
 */
export default function LegalNotice({ onAccept, privacyUrl = BR_CONFIG.privacyUrl }: LegalNoticeProps) {
  const [checked, setChecked] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const moreId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const textId = useId();

  // El foco entra al aviso para que lectores de pantalla y teclado lo encuentren primero.
  useEffect(() => dialogRef.current?.focus(), []);

  return (
    <div className="legal-backdrop">
      <div
        ref={dialogRef}
        className="legal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={textId}
        tabIndex={-1}
      >
        <h2 id={titleId} className="legal__title">{LEGAL.title}</h2>

        {/* El texto hace scroll por su cuenta; título, casilla y botón quedan siempre a la vista. Enfocable para poder leerlo con teclado. */}
        <div id={textId} className="legal__text" role="region" aria-labelledby={titleId} tabIndex={0}>
          {LEGAL.paragraphs.slice(0, LEGAL.visibleParagraphs).map((text) => <p key={text}>{text}</p>)}

          {/* El resto del aviso (y el enlace al completo) queda oculto, también para lectores de pantalla, hasta pulsar «Ver más». */}
          <div id={moreId} ref={moreRef} className="legal__more" hidden={!expanded}>
            {LEGAL.paragraphs.slice(LEGAL.visibleParagraphs).map((text) => <p key={text}>{text}</p>)}
            {privacyUrl && (
              <p>
                <a href={privacyUrl} target="_blank" rel="noopener noreferrer">{LEGAL.fullNotice}</a>
              </p>
            )}
          </div>

          <button
            type="button"
            className="legal__toggle"
            aria-expanded={expanded}
            aria-controls={moreId}
            onClick={() => {
              const next = !expanded;
              setExpanded(next);
              // al desplegar, lo nuevo empieza a la vista; el foco se queda en el botón
              if (next) requestAnimationFrame(() => moreRef.current?.scrollIntoView?.({ block: "nearest" }));
            }}
          >
            {expanded ? LEGAL.less : LEGAL.more}
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </div>

        <div className="legal__footer">
          <label className="legal__check">
            <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
            <span>{LEGAL.checkbox}</span>
          </label>

          <button type="button" className="button" disabled={!checked} onClick={onAccept}>
            {LEGAL.accept}
          </button>
        </div>
      </div>
    </div>
  );
}
