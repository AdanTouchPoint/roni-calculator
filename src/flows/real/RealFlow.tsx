import { useStore } from "../../state/store";
import AddContact from "./AddContact";
import Chain from "./Chain";
import Close from "./Close";
import CutContact from "./CutContact";
import MirrorIntro from "./MirrorIntro";
import NetworkOff from "./NetworkOff";
import NetworkScreen from "./NetworkScreen";
import Origin from "./Origin";
import Reveal from "./Reveal";
import Start from "./Start";

export default function RealFlow() {
  const { nav, dispatch, real, realDispatch, startFlow } = useStore();

  switch (nav.step) {
    case 1:
      return (
        <Start
          onOwn={() => { realDispatch({ type: "startOwn" }); dispatch({ type: "next" }); }}
          onDemo={() => { realDispatch({ type: "startDemo" }); dispatch({ type: "goTo", step: 4 }); }}
        />
      );
    case 2:
      return <Origin real={real} onChange={realDispatch} onContinue={() => dispatch({ type: "next" })} />;
    case 3:
    case 4: {
      // La pantalla 03 es una hoja sobre la 04: se renderizan juntas para que la red no se reinicie.
      const adding = nav.step === 3;
      return (
        <>
          <div inert={adding} aria-hidden={adding || undefined}>
            <NetworkScreen
              real={real}
              onAdd={() => dispatch({ type: "goTo", step: 3 })}
              onReveal={() => dispatch({ type: "goTo", step: 5 })}
              onSelect={(id) => { realDispatch({ type: "openChain", id, from: 4 }); dispatch({ type: "goTo", step: 6 }); }}
            />
          </div>
          {adding && (
            <AddContact
              contacts={real.contacts}
              startYear={real.startYear}
              onAdd={(contact) => { realDispatch({ type: "addContact", contact }); dispatch({ type: "goTo", step: 4 }); }}
              onAddAnother={(contact) => realDispatch({ type: "addContact", contact })}
              onClose={() => dispatch({ type: "goTo", step: 4 })}
            />
          )}
        </>
      );
    }
    case 5:
      return (
        <Reveal
          real={real}
          onChain={(id) => { realDispatch({ type: "openChain", id, from: 5 }); dispatch({ type: "goTo", step: 6 }); }}
          onMirror={() => dispatch({ type: "goTo", step: 7 })}
        />
      );
    case 6:
      return real.chain ? (
        <Chain real={real} contactId={real.chain.id} onMirror={() => dispatch({ type: "goTo", step: 7 })} />
      ) : (
        <p>Elige un contacto para ver su cadena.</p>
      );
    case 7:
      return (
        <MirrorIntro
          real={real}
          onActivate={() => { realDispatch({ type: "cut", id: null }); dispatch({ type: "goTo", step: 8 }); }}
          onBack={() => dispatch({ type: "goTo", step: 5 })}
        />
      );
    case 8:
      return (
        <CutContact
          real={real}
          onCut={(id) => realDispatch({ type: "cut", id })}
          onNetworkOff={() => dispatch({ type: "goTo", step: 9 })}
        />
      );
    case 9:
      return (
        <NetworkOff
          real={real}
          onCard={() => dispatch({ type: "goTo", step: 10 })}
          onBackToNetwork={() => dispatch({ type: "goTo", step: 4 })}
        />
      );
    default:
      return (
        <Close
          real={real}
          onKeepAdding={() => dispatch({ type: "goTo", step: 4 })}
          onCalculateOwn={() => startFlow("projected")}
        />
      );
  }
}
