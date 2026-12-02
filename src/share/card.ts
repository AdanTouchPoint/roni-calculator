import { annualInvestment, introducedShare, networkBusiness, roni, type Contact } from "../engine/real";
import { formatMXN, formatRoni } from "../lib/format";
import { realYears } from "../flows/real/period";
import type { RealState } from "../state/real";

/** Lo que necesitan la vista y la imagen de cualquier tarjeta (real o proyectada). */
export interface CardModel {
  /** "MI RONI · BUSINESS REPUBLIC" */
  eyebrow: string;
  roniText: string;
  summary: string;
  /** cifras de ejemplo, no del usuario */
  example: boolean;
  /** "DATOS DE EJEMPLO" / "PROYECCIÓN DE EJEMPLO" */
  exampleLabel: string;
  /** red de contactos reales para la miniatura (tarjeta real) */
  contacts: readonly Contact[];
  /** clientes por año para la miniatura (tarjeta proyectada); null en la tarjeta real */
  projectedCounts: readonly number[] | null;
  fileName: string;
  shareTitle: string;
}

export interface RealCardModel extends CardModel {
  business: number;
  startYear: number;
  introducedPct: number;
}

/** Todo lo que lleva la tarjeta «Mi RONI», calculado una sola vez para la vista y para la imagen. */
export const cardModel = (real: RealState, currentYear = new Date().getFullYear()): RealCardModel => {
  const investment = annualInvestment(real.membership, real.monthlyEvents) * realYears(real, currentYear);
  const business = networkBusiness(real.contacts);
  const introducedPct = Math.round(introducedShare(real.contacts) * 100);

  const summary =
    business === 0
      ? "Todavía sin negocio registrado. Cada contacto cuenta."
      : `${formatMXN(business)} en negocio desde ${real.startYear}.${
          introducedPct > 0 ? ` El ${introducedPct}% vino de personas que me presentaron.` : ""
        }`;

  const roniText = formatRoni(roni(business, investment));
  return {
    eyebrow: "MI RONI · BUSINESS REPUBLIC",
    roniText,
    business,
    startYear: real.startYear,
    introducedPct,
    summary,
    example: real.mode === "demo",
    exampleLabel: "DATOS DE EJEMPLO",
    contacts: real.contacts,
    projectedCounts: null,
    fileName: `mi-roni-${roniText}.png`,
    shareTitle: "Mi RONI",
  };
};

export const cardFileName = (card: CardModel): string => card.fileName;
