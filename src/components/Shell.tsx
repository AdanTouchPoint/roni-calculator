import { useEffect, useRef, type ReactNode } from "react";
import "./shell.css";
import "./ui.css";

interface ShellProps {
  children: ReactNode;
  /** "Paso 3 de 10"; si falta no se muestra barra de progreso */
  step?: { current: number; total: number };
  onBack?: () => void;
  onHome: () => void;
  /** pantalla con cifras de ejemplo: muestra la etiqueta punteada */
  example?: boolean;
  exampleLabel?: string;
  /** pantallas de RONI espejo: fondo oscuro y logo blanco */
  mirror?: boolean;
  /** cambia con cada pantalla: el foco se mueve al título para lectores de pantalla y teclado */
  focusKey?: string;
}

export default function Shell({ children, step, onBack, onHome, example = false, exampleLabel = "Datos de ejemplo", mirror = false, focusKey }: ShellProps) {
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    document.body.classList.toggle("theme-mirror", mirror);
    return () => document.body.classList.remove("theme-mirror");
  }, [mirror]);

  // Al cambiar de pantalla el botón pulsado desaparece: sin esto el foco se pierde. Va al título (o a la pantalla).
  useEffect(() => {
    if (focusKey === undefined) return;
    if (document.querySelector('[role="dialog"]')) return; // la hoja de nuevo contacto enfoca su propio campo
    const target = mainRef.current?.querySelector<HTMLElement>("h1") ?? mainRef.current;
    if (!target) return;
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }, [focusKey]);

  return (
    <div className="shell">
      <header className="shell__header">
        {onBack && (
          <button type="button" className="shell__back" onClick={onBack} aria-label="Atrás">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
          </button>
        )}
        <button type="button" className="shell__logo" onClick={onHome} aria-label="Ir al inicio">
          <img src={mirror ? "/brand/business-republic-blanco.png" : "/brand/business-republic-blanco-verde.png"} alt="Business Republic" height={28} />
        </button>
        {example && <span className="shell__badge">{exampleLabel}</span>}
      </header>

      {step && (
        <div className="shell__progress">
          <progress value={step.current} max={step.total} aria-label="Avance" />
          <span>{`Paso ${step.current} de ${step.total}`}</span>
        </div>
      )}

      <main className="shell__main" ref={mainRef}>{children}</main>
    </div>
  );
}
