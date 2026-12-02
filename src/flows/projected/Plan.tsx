import { useMemo } from "react";
import { BR_CONFIG } from "../../data/br-config";
import { BR_STANDARDS, type BrStandards } from "../../data/br-standards";
import { computeProjection } from "../../engine/projected";
import { formatMXN, formatRoni } from "../../lib/format";
import { projectedCardModel } from "../../share/projectedCard";
import { useShareCard } from "../../share/useShareCard";
import { effectiveInputs, type ProjectedState } from "../../state/projected";
import "../real/reveal.css";
import "./projected.css";

interface PlanProps {
  state: ProjectedState;
  standards?: BrStandards;
  /** enlace de la llamada de seguimiento; inyectable para pruebas */
  callUrl?: string;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** P9 · Plan y cierre */
export default function Plan({ state, standards = BR_STANDARDS, callUrl = BR_CONFIG.followUpCallUrl }: PlanProps) {
  const projection = computeProjection(effectiveInputs(state), standards);
  const { model, exposure, results, totals, years } = projection;
  const card = useMemo(() => projectedCardModel(state, standards), [state, standards]);
  const { status, error, message, share } = useShareCard(card);

  const eventsPerMonth = exposure.eventsPerMonth.used;
  const contactsPerMonth = eventsPerMonth * exposure.contactsPerEvent.used;
  const meetingsPerMonth = Math.round(model.meetingsPerYear / 12);
  const toCover = Math.max(1, Math.ceil(results.clientsToBreakEven));
  const roni = formatRoni(results.roni);

  const steps = [
    {
      title: "Mes 1",
      text: `${plural(eventsPerMonth, "evento BR", "eventos BR")}, ${plural(contactsPerMonth, "contacto nuevo", "contactos nuevos")} y ${plural(meetingsPerMonth, "reunión", "reuniones")} con decisores`,
    },
    results.breakEvenMonth > 0
      ? { title: `Mes ${results.breakEvenMonth}`, text: `Con ${plural(toCover, "cliente", "clientes")} recuperas la inversión del año` }
      : { title: "Equilibrio", text: "Con estos supuestos aún no recuperas la inversión del año" },
    { title: "Año 1", text: `${plural(Math.round(years[0].totalClients), "cliente", "clientes")} y ${formatMXN(years[0].business)} en negocio` },
    { title: "Año 3", text: `${plural(Math.round(totals.clients), "cliente", "clientes")}, ${formatMXN(totals.business)} y un RONI de ${roni}` },
  ];

  const mailto = `mailto:?subject=${encodeURIComponent("Mi RONI proyectado")}&body=${encodeURIComponent(
    [
      `Mi RONI proyectado a 3 años: ${roni}`,
      `Negocio proyectado: ${formatMXN(totals.business)}`,
      `Inversión en Business Republic (3 años): ${formatMXN(totals.investment)}`,
      results.breakEvenMonth > 0 ? `Punto de equilibrio: mes ${results.breakEvenMonth}` : "",
      `Costo de esperar: ${formatMXN(projection.mirror.costPerMonth)} al mes`,
      "",
      "Proyección de ejemplo con supuestos por validar con Business Republic.",
    ].filter((line, i, all) => line !== "" || all[i - 1] !== "").join("\n"),
  )}`;

  return (
    <section className="screen">
      <h1 className="screen__title">Así recuperas tu inversión</h1>

      <ol className="chain plan">
        {steps.map((step) => (
          <li className="chain__item" key={step.title}>
            <span className="chain__avatar chain__avatar--origin plan__dot" aria-hidden="true" />
            <div className="chain__body">
              <strong>{step.title}</strong>
              <span className="chain__detail">{step.text}</span>
            </div>
          </li>
        ))}
      </ol>

      <div className="plan__card" aria-label="Mi RONI proyectado">
        <div>
          <p className="share-card__eyebrow">Mi RONI proyectado</p>
          <p className="plan__roni">{roni}</p>
        </div>
        <img src="/brand/favicon-br-blanco-verde.png" alt="" width={72} />
      </div>
      <p className="screen__note">A los 12 meses, compara esta proyección con tu RONI real.</p>

      <div className="screen__footer">
        {callUrl ? (
          <a className="button close__link" href={callUrl} target="_blank" rel="noopener noreferrer">Agendar llamada de seguimiento</a>
        ) : (
          <button type="button" className="button" disabled title="Enlace por definir con Business Republic">Agendar llamada de seguimiento</button>
        )}
        <a className="button button--outline close__link" href={mailto}>Enviar mi proyección por correo</a>
        <button type="button" className="button button--outline" disabled={status !== "ready"} onClick={share}>
          {status === "preparing" ? "Preparando imagen…" : "Compartir proyección como imagen"}
        </button>
        <p className="screen__note" role="status">{status === "error" ? error : message}</p>
      </div>
    </section>
  );
}
