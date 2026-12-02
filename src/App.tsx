import { useEffect, useRef } from "react";
import LegalNotice from "./components/LegalNotice";
import Shell from "./components/Shell";
import Home from "./flows/Home";
import { realBackStep } from "./flows/real/back";
import ProjectedFlow from "./flows/projected/ProjectedFlow";
import RealFlow from "./flows/real/RealFlow";
import { StoreProvider, useStore } from "./state/store";
import { STEP_COUNT } from "./state/nav";

function Screen() {
  const { nav, dispatch, real, startFlow, legalAccepted, acceptLegal } = useStore();

  // Al aceptar el aviso, el foco pasa al título de la pantalla de inicio (el aviso ya no está).
  const wasAccepted = useRef(legalAccepted);
  useEffect(() => {
    if (!wasAccepted.current && legalAccepted) {
      const title = document.querySelector<HTMLElement>(".home__title");
      title?.setAttribute("tabindex", "-1");
      title?.focus({ preventScroll: true });
    }
    wasAccepted.current = legalAccepted;
  }, [legalAccepted]);

  if (nav.flow === "home") {
    return (
      <>
        {/* Mientras el aviso está abierto, el inicio queda inerte: no se puede tocar ni leer por detrás */}
        <main className="app" inert={!legalAccepted}>
          <Home onStart={startFlow} />
        </main>
        {!legalAccepted && <LegalNotice onAccept={acceptLegal} />}
      </>
    );
  }

  const goBack = () => {
    if (nav.flow === "real") {
      const target = realBackStep(nav.step, real.mode, real.chain?.from ?? null);
      if (target !== null) return dispatch({ type: "goTo", step: target });
    }
    dispatch({ type: "back" });
  };

  return (
    <Shell
      step={{ current: nav.step, total: STEP_COUNT[nav.flow] }}
      onBack={goBack}
      onHome={() => dispatch({ type: "goHome" })}
      focusKey={`${nav.flow}-${nav.step}`}
      example={(nav.flow === "real" && real.mode === "demo") || (nav.flow === "projected" && nav.step >= 6)}
      exampleLabel={nav.flow === "projected" ? "Proyección de ejemplo" : undefined}
      mirror={(nav.flow === "real" && nav.step >= 7 && nav.step <= 9) || (nav.flow === "projected" && nav.step === 8)}
    >
      {nav.flow === "real" ? <RealFlow /> : <ProjectedFlow />}
    </Shell>
  );
}

interface AppProps {
  /** solo para pruebas: fuerza el estado del aviso; sin esto se consulta lo guardado en el dispositivo (24 h) */
  legalAccepted?: boolean;
}

export default function App({ legalAccepted }: AppProps) {
  return (
    <StoreProvider legalAccepted={legalAccepted}>
      <Screen />
    </StoreProvider>
  );
}
