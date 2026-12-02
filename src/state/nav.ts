export type Flow = "home" | "real" | "projected";

export interface NavState {
  flow: Flow;
  step: number;
}

export type NavAction =
  | { type: "start"; flow: Exclude<Flow, "home"> }
  | { type: "next" }
  | { type: "back" }
  | { type: "goTo"; step: number }
  | { type: "goHome" };

/** Pantallas por flujo: real 01–10, proyectado P1–P9. */
export const STEP_COUNT = { real: 10, projected: 9 } as const;

export const initialNav: NavState = { flow: "home", step: 1 };

export const navReducer = (state: NavState, action: NavAction): NavState => {
  switch (action.type) {
    case "start":
      return { flow: action.flow, step: 1 };
    case "goHome":
      return initialNav;
    case "next":
      if (state.flow === "home") return state;
      return { ...state, step: Math.min(state.step + 1, STEP_COUNT[state.flow]) };
    case "back":
      if (state.flow === "home") return state;
      return state.step <= 1 ? initialNav : { ...state, step: state.step - 1 };
    case "goTo":
      if (state.flow === "home") return state;
      return action.step >= 1 && action.step <= STEP_COUNT[state.flow]
        ? { ...state, step: action.step }
        : state;
  }
};
