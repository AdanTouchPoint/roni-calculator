import { useState } from "react";
import { BR_STANDARDS, type BrStandards } from "../../data/br-standards";
import { computeProjection } from "../../engine/projected";
import { formatMXN } from "../../lib/format";
import { effectiveInputs, type ProjectedState } from "../../state/projected";
import { nodesPerYear } from "./layout";
import ProjectedNetwork from "./ProjectedNetwork";
import "./projected.css";

interface ProjectedNetworkScreenProps {
  state: ProjectedState;
  onNext: () => void;
  standards?: BrStandards;
}

const YEARS = [1, 2, 3] as const;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** P6 · Red proyectada */
export default function ProjectedNetworkScreen({ state, onNext, standards = BR_STANDARDS }: ProjectedNetworkScreenProps) {
  const [year, setYear] = useState<1 | 2 | 3>(3);
  const projection = computeProjection(effectiveInputs(state), standards);
  const upTo = projection.years.slice(0, year);

  const business = upTo.at(-1)!.cumulativeBusiness;
  const clients = upTo.reduce((sum, y) => sum + y.totalClients, 0);
  const referrals = upTo.reduce((sum, y) => sum + y.referralClients, 0);
  const referralPct = clients > 0 ? Math.round((referrals / clients) * 100) : 0;
  const counts = nodesPerYear(projection.years.map((y) => y.totalClients));

  return (
    <section className="screen">
      <div className="business">
        <p className="screen__eyebrow">{`Negocio proyectado a ${plural(year, "año", "años")}`}</p>
        <p className="business__value" data-testid="projected-business">{formatMXN(business)}</p>
        <p className="business__meta" data-testid="projected-meta">
          {plural(Math.round(clients), "cliente", "clientes")}
          {referralPct > 0 ? ` · ${referralPct}% llegan por referidos` : ""}
        </p>
      </div>

      <div role="radiogroup" aria-label="Año de la proyección" className="year-tabs">
        {YEARS.map((y) => (
          <button key={y} type="button" role="radio" aria-checked={year === y} className="chip" onClick={() => setYear(y)}>
            Año {y}
          </button>
        ))}
      </div>

      <ProjectedNetwork counts={counts} litUpTo={year} />

      <ul className="legend" aria-label="Leyenda">
        <li><span className="legend__dot legend__dot--g1" />Año 1</li>
        <li><span className="legend__dot legend__dot--g2" />Año 2</li>
        <li><span className="legend__dot legend__dot--g3" />Año 3</li>
      </ul>
      <p className="screen__note">La red se enciende año por año. Los círculos punteados son contactos que aún no conoces.</p>

      <div className="screen__footer">
        <button type="button" className="button" onClick={onNext}>Ver mi RONI proyectado</button>
      </div>
    </section>
  );
}
