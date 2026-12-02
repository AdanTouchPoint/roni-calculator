import { formatMXN } from "../../lib/format";
import type { Contact } from "../../engine/real";
import { layoutNetwork, VIEW } from "./layout";
import NetworkPulses from "./NetworkPulses";
import "./network.css";

/** radio mínimo (unidades del dibujo) de la zona táctil: ≈ 44 px con la red a ancho de teléfono */
const MIN_HIT_R = 24;

const KIND_LABEL: Record<Contact["kind"], string> = {
  recurring: "cliente recurrente",
  project: "cliente por proyecto",
  alliance: "alianza",
  none: "aún sin negocio",
};

interface NetworkViewProps {
  contacts: readonly Contact[];
  /** si se da, cada contacto es un botón que abre su cadena */
  onSelect?: (id: string) => void;
  /** RONI espejo: contacto cortado y todo lo que desaparece con él (incluye al cortado) */
  cutId?: string | null;
  removed?: ReadonlySet<string>;
  /** solo decoración: oculta a lectores de pantalla y desvanece la red */
  fade?: boolean;
  /** solo decoración: la red empieza apagada y se enciende nodo por nodo */
  light?: boolean;
}

export default function NetworkView({ contacts, onSelect, cutId = null, removed, fade = false, light = false }: NetworkViewProps) {
  const layout = layoutNetwork(contacts);
  const { center } = layout;

  return (
    <figure className={`network${fade ? " network--fade" : ""}${light ? " network--light" : ""}`} aria-hidden={fade || light || undefined}>
      <svg
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        role="group"
        aria-label={`Red de ${contacts.length} contactos alrededor de ti`}
      >
        {layout.rings.map((r, i) => (
          <circle key={i} className="network__ring" cx={center.x} cy={center.y} r={r} />
        ))}
        {layout.edges.map((e) => (
          <line key={e.to} className={`network__edge${removed?.has(e.to) ? " network__edge--removed" : ""}`} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} />
        ))}

        {!fade && <NetworkPulses edges={layout.edges} light={light} skip={(e) => removed?.has(e.to) ?? false} />}

        <g>
          <circle className="network__center" cx={center.x} cy={center.y} r={layout.centerR} />
          {!light && <text className="network__label network__label--center" x={center.x} y={center.y} fontSize={14}>TÚ</text>}
        </g>

        {layout.nodes.map((n, i) => {
          const isCut = n.id === cutId;
          const isRemoved = removed?.has(n.id) ?? false;
          // En el espejo, lo que ya desapareció con otro contacto no se puede tocar.
          const interactive = Boolean(onSelect) && (!isRemoved || isCut);
          const state = isCut ? ", cortado" : isRemoved ? ", no existiría" : "";
          return (
            <g
              key={n.id}
              className={[
                "network__node",
                `network__node--g${Math.min(n.grade, 3)}`,
                interactive ? "network__node--action" : "",
                isRemoved ? "network__node--removed" : "",
                isCut ? "network__node--cut" : "",
              ].filter(Boolean).join(" ")}
              style={fade || light ? ({ "--i": i } as React.CSSProperties) : undefined}
              role={interactive ? "button" : "img"}
              tabIndex={interactive ? 0 : undefined}
              aria-label={`${n.name}, ${n.grade}º grado, ${KIND_LABEL[n.kind]}, ${formatMXN(n.total)}${state}`}
              onClick={interactive ? () => onSelect!(n.id) : undefined}
              onKeyDown={interactive ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect!(n.id); } } : undefined}
            >
              {/* Zona táctil mínima: los círculos chicos serían difíciles de tocar con el dedo */}
              {interactive && <circle className="network__hit" cx={n.x} cy={n.y} r={Math.max(n.r, MIN_HIT_R)} />}
              <circle cx={n.x} cy={n.y} r={n.r} />
              {!light && (
                <text
                  className="network__label"
                  x={n.x}
                  y={n.y}
                  fontSize={Math.max(9, Math.round(n.r * 0.62))}
                >
                  {n.initials}
                </text>
              )}
            </g>
          );
        })}
      </svg>

    </figure>
  );
}
