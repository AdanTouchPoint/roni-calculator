import type { RealState } from "../../state/real";

/** Paso al que lleva «Atrás» en el flujo real; null = regresar al inicio de la app. */
export const realBackStep = (step: number, mode: RealState["mode"], chainFrom: 4 | 5 | null = null): number | null => {
  if (step <= 1) return null;
  if (step === 3) return 4; // la hoja de nuevo contacto se cierra sobre la red
  if (step === 4) return mode === "demo" ? 1 : 2;
  if (step === 6) return chainFrom ?? 5; // la cadena regresa a donde se abrió
  if (step === 7) return 5; // la cadena (06) es opcional: la transición regresa a la revelación
  return step - 1;
};
