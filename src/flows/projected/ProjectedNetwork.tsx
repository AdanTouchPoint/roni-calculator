import { VIEW } from "../real/layout";
import NetworkPulses from "../real/NetworkPulses";
import { layoutProjectedNetwork } from "./layout";

interface ProjectedNetworkProps {
  /** nodos por año (5, 8, 9) */
  counts: readonly number[];
  /** años encendidos: 1, 2 o 3; los demás se ven punteados */
  litUpTo: 1 | 2 | 3;
}

/** Red proyectada: «Tú» al centro y un anillo por año, que se enciende año por año. */
export default function ProjectedNetwork({ counts, litUpTo }: ProjectedNetworkProps) {
  const layout = layoutProjectedNetwork(counts);
  const total = layout.nodes.length;
  const lit = layout.nodes.filter((n) => n.year <= litUpTo).length;

  return (
    <figure className="network">
      <svg viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} role="img" aria-label={`Red proyectada: ${lit} de ${total} clientes encendidos en ${litUpTo} ${litUpTo === 1 ? "año" : "años"}`}>
        {layout.rings.map((r) => (
          <circle key={r} className="network__ring" cx={layout.center.x} cy={layout.center.y} r={r} />
        ))}
        {layout.edges.map((e, i) => (
          <line
            key={e.to}
            className={`network__edge${layout.nodes[i].year > litUpTo ? " network__edge--removed" : ""}`}
            x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2}
          />
        ))}
        <NetworkPulses edges={layout.edges} skip={(_, i) => layout.nodes[i].year > litUpTo} />
        <circle className="network__center" cx={layout.center.x} cy={layout.center.y} r={layout.centerR} />
        <text className="network__label network__label--center" x={layout.center.x} y={layout.center.y} fontSize={14}>TÚ</text>
        {layout.nodes.map((n) => (
          <circle
            key={n.id}
            cx={n.x}
            cy={n.y}
            r={n.r}
            data-year={n.year}
            data-lit={n.year <= litUpTo}
            className={`projected__node projected__node--y${n.year}${n.year > litUpTo ? " projected__node--off" : ""}`}
          />
        ))}
      </svg>
    </figure>
  );
}
