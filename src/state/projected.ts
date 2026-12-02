import { BR_STANDARDS, type BrStandards } from "../data/br-standards";
import { EXAMPLE_PROSPECT } from "../data/projected-example";
import { computeProjection, type ProjectedInputs } from "../engine/projected";

/** Cómo vende el prospecto: define qué datos del paso 2 se piden. */
export type SalesModel = "project" | "recurring" | "both";

export interface ProjectedState {
  /** texto libre, opcional */
  product: string;
  model: SalesModel;
  /** lo capturado; la mezcla real de clientes sale de `effectiveInputs` */
  inputs: ProjectedInputs;
}

type NumericKey = {
  [K in keyof ProjectedInputs]-?: ProjectedInputs[K] extends number | undefined ? K : never;
}[keyof ProjectedInputs];

export type ProjectedAction =
  | { type: "reset" }
  | { type: "setProduct"; value: string }
  | { type: "setModel"; model: SalesModel }
  | { type: "setInput"; key: NumericKey; value: number | undefined };

export const initialProjected: ProjectedState = { product: "", model: "both", inputs: EXAMPLE_PROSPECT };

export const projectedReducer = (state: ProjectedState, action: ProjectedAction): ProjectedState => {
  switch (action.type) {
    case "reset":
      return initialProjected;
    case "setProduct":
      return { ...state, product: action.value };
    case "setModel":
      return { ...state, model: action.model };
    case "setInput":
      return { ...state, inputs: { ...state.inputs, [action.key]: action.value } };
  }
};

/** Entradas listas para el motor: el modelo de venta fija el % de clientes recurrentes. */
export const effectiveInputs = (state: ProjectedState): ProjectedInputs => ({
  ...state.inputs,
  recurringShare: state.model === "project" ? 0 : state.model === "recurring" ? 1 : state.inputs.recurringShare,
});

/**
 * ¿Se puede avanzar desde este paso?
 * 2: hay ticket y/o fee según el modelo · 4: hay al menos una reunión al año · 5: hay inversión.
 */
export const stepValid = (step: number, state: ProjectedState, standards: BrStandards = BR_STANDARDS): boolean => {
  const inputs = effectiveInputs(state);
  switch (step) {
    case 2: {
      const needsTicket = state.model !== "recurring";
      const needsFee = state.model !== "project";
      return (!needsTicket || inputs.ticket > 0) && (!needsFee || (inputs.monthlyFee > 0 && inputs.contractMonths > 0));
    }
    case 4:
      return computeProjection(inputs, standards).model.meetingsPerYear > 0;
    case 5:
      return inputs.membership + inputs.monthlyEventsSpend * 12 > 0;
    default:
      return true;
  }
};
