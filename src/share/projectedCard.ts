import { BR_STANDARDS, type BrStandards } from "../data/br-standards";
import { computeProjection } from "../engine/projected";
import { formatMXN, formatRoni } from "../lib/format";
import { effectiveInputs, type ProjectedState } from "../state/projected";
import { nodesPerYear } from "../flows/projected/layout";
import type { CardModel } from "./card";

/** Tarjeta «Mi RONI proyectado» (escenario base) para compartir como imagen. */
export const projectedCardModel = (state: ProjectedState, standards: BrStandards = BR_STANDARDS): CardModel => {
  const projection = computeProjection(effectiveInputs(state), standards);
  const clients = Math.round(projection.totals.clients);
  const roniText = formatRoni(projection.results.roni);

  return {
    eyebrow: "MI RONI PROYECTADO · BUSINESS REPUBLIC",
    roniText,
    summary: `${formatMXN(projection.totals.business)} proyectados a 3 años con ${clients} ${clients === 1 ? "cliente" : "clientes"} y una inversión de ${formatMXN(projection.totals.investment)}.`,
    example: true,
    exampleLabel: "PROYECCIÓN DE EJEMPLO",
    contacts: [],
    projectedCounts: nodesPerYear(projection.years.map((y) => y.totalClients)),
    fileName: `mi-roni-proyectado-${roniText}.png`,
    shareTitle: "Mi RONI proyectado",
  };
};
