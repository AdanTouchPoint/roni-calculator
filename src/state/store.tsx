import { createContext, useCallback, useContext, useMemo, useReducer, useState, type Dispatch, type ReactNode } from "react";
import { hasValidAcceptance, recordAcceptance } from "../lib/legalConsent";
import { initialNav, navReducer, type NavAction, type NavState } from "./nav";
import { initialProjected, projectedReducer, type ProjectedAction, type ProjectedState } from "./projected";
import { initialReal, realReducer, type RealAction, type RealState } from "./real";

/**
 * Estado global en memoria. Nada se guarda ni se envía: recargar reinicia la demo.
 * Las tareas siguientes agregan aquí los datos del flujo proyectado.
 */
interface Store {
  nav: NavState;
  dispatch: Dispatch<NavAction>;
  real: RealState;
  realDispatch: Dispatch<RealAction>;
  projected: ProjectedState;
  projectedDispatch: Dispatch<ProjectedAction>;
  /** entra a un flujo; el proyectado siempre arranca con los valores de ejemplo */
  startFlow: (flow: "real" | "projected") => void;
  /** ¿ya se confirmó el aviso de privacidad? Se recuerda 24 horas en este dispositivo (solo la hora de aceptación) */
  legalAccepted: boolean;
  acceptLegal: () => void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children, legalAccepted: initialLegal }: { children: ReactNode; legalAccepted?: boolean }) {
  // `initialLegal` solo lo usan las pruebas; en la app real se consulta lo guardado en el dispositivo.
  const [legalAccepted, setLegalAccepted] = useState(() => initialLegal ?? hasValidAcceptance());
  const acceptLegal = useCallback(() => {
    recordAcceptance();
    setLegalAccepted(true);
  }, []);
  const [nav, dispatch] = useReducer(navReducer, initialNav);
  const [real, realDispatch] = useReducer(realReducer, initialReal);
  const [projected, projectedDispatch] = useReducer(projectedReducer, initialProjected);
  const startFlow = useCallback((flow: "real" | "projected") => {
    if (flow === "projected") projectedDispatch({ type: "reset" });
    dispatch({ type: "start", flow });
  }, []);
  const value = useMemo(
    () => ({ nav, dispatch, real, realDispatch, projected, projectedDispatch, startFlow, legalAccepted, acceptLegal }),
    [nav, real, projected, startFlow, legalAccepted, acceptLegal],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore debe usarse dentro de <StoreProvider>");
  return store;
}
