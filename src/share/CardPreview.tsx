import { layoutNetwork, VIEW } from "../flows/real/layout";
import NetworkPulses from "../flows/real/NetworkPulses";
import type { CardModel } from "./card";
import "./share.css";

/** Vista en pantalla de la tarjeta; la imagen exportada se dibuja con los mismos datos y colores. */
export default function CardPreview({ card }: { card: CardModel }) {
  const layout = layoutNetwork(card.contacts);

  return (
    <article className="share-card" aria-label="Tarjeta Mi RONI">
      <header className="share-card__header">
        <div>
          <p className="share-card__eyebrow">Mi RONI · Business Republic</p>
          {card.example && <p className="share-card__eyebrow share-card__eyebrow--small">Datos de ejemplo</p>}
        </div>
        <img className="share-card__isotype" src="/brand/favicon-br-blanco-verde.png" alt="" width={72} />
      </header>

      <p className="share-card__roni" aria-label={`Mi RONI: ${card.roniText}`}>{card.roniText}</p>
      <p className="share-card__summary">{card.summary}</p>

      <svg className="share-card__network" viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} aria-hidden="true">
        {layout.edges.map((e) => (
          <line key={e.to} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} className="share-card__edge" />
        ))}
        <NetworkPulses edges={layout.edges} />
        <circle cx={layout.center.x} cy={layout.center.y} r={layout.centerR} className="share-card__center" />
        {layout.nodes.map((n) => (
          <circle key={n.id} cx={n.x} cy={n.y} r={n.r} className={`share-card__node share-card__node--g${Math.min(n.grade, 3)}`} />
        ))}
      </svg>
    </article>
  );
}
