import { CASE_ASSUMPTIONS, CASE_CONTACTS } from "../data/case";
import type { Contact } from "../engine/real";

export const ORIGINS = ["Desayuno BR", "Networking Night", "Summit", "Me presentó un miembro"] as const;
export type Origin = (typeof ORIGINS)[number];

export const ORIGIN_TITLE: Record<Origin, string> = {
  "Desayuno BR": "Desayuno Business Republic",
  "Networking Night": "Networking Night",
  Summit: "Summit",
  "Me presentó un miembro": "Presentación de un miembro",
};

/** "Todo lo que nació de …" */
export const ORIGIN_PHRASE: Record<Origin, string> = {
  "Desayuno BR": "un desayuno",
  "Networking Night": "un networking night",
  Summit: "un summit",
  "Me presentó un miembro": "una presentación de un miembro",
};

export interface RealState {
  /** null hasta que el usuario elige en la pantalla 01 */
  mode: "own" | "demo" | null;
  origin: Origin;
  startYear: number;
  membership: number;
  monthlyEvents: number;
  contacts: readonly Contact[];
  /** consecutivo para ids de contactos nuevos */
  nextId: number;
  /** contacto cuya cadena se está viendo y de qué pantalla vino (para Atrás) */
  chain: { id: string; from: 4 | 5 } | null;
  /** RONI espejo: contacto cortado (con todo lo que nació de él) */
  cut: string | null;
}

export type RealAction =
  | { type: "startOwn" }
  | { type: "startDemo" }
  | { type: "cut"; id: string | null }
  | { type: "openChain"; id: string; from: 4 | 5 }
  | { type: "addContact"; contact: Omit<Contact, "id"> }
  | { type: "setField"; field: "origin"; value: Origin }
  | { type: "setField"; field: "startYear" | "membership" | "monthlyEvents"; value: number };

const suggested = {
  origin: ORIGINS[0],
  startYear: CASE_ASSUMPTIONS.startYear,
  membership: CASE_ASSUMPTIONS.membership,
  monthlyEvents: CASE_ASSUMPTIONS.monthlyEvents,
} as const;

export const initialReal: RealState = { mode: null, ...suggested, contacts: [], nextId: 1, chain: null, cut: null };

export const realReducer = (state: RealState, action: RealAction): RealState => {
  switch (action.type) {
    case "startOwn":
      return { mode: "own", ...suggested, contacts: [], nextId: 1, chain: null, cut: null };
    case "startDemo":
      return { mode: "demo", ...suggested, contacts: CASE_CONTACTS, nextId: 1, chain: null, cut: null };
    case "cut":
      return { ...state, cut: action.id };
    case "openChain":
      return { ...state, chain: { id: action.id, from: action.from } };
    case "addContact":
      return {
        ...state,
        contacts: [...state.contacts, { ...action.contact, id: `c${state.nextId}` }],
        nextId: state.nextId + 1,
      };
    case "setField":
      return { ...state, [action.field]: action.value };
  }
};
