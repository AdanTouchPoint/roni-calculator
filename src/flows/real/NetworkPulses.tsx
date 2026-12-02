import "./network.css";

interface Edge { to: string; x1: number; y1: number; x2: number; y2: number }

interface NetworkPulsesProps {
  edges: readonly Edge[];
  /** conexiones que no deben llevar pulso (apagadas, cortadas o aún sin encender) */
  skip?: (edge: Edge, index: number) => boolean;
  /** la red se enciende nodo por nodo: los pulsos arrancan cuando su nodo ya está encendido */
  light?: boolean;
}

/** unidades del dibujo por segundo: todos los pulsos viajan a la misma velocidad, sin importar el largo de la línea */
const SPEED = 55;

/**
 * Puntos luminosos que recorren las conexiones, como en el sitio de Business Republic.
 * Es decoración: va oculta a lectores de pantalla y se apaga con «reducir movimiento».
 * Se dibuja antes que los nodos, así que los pulsos «entran» y «salen» de ellos.
 */
export default function NetworkPulses({ edges, skip, light = false }: NetworkPulsesProps) {
  return (
    <g className="network__pulses" aria-hidden="true">
      {edges.map((e, i) => {
        if (skip?.(e, i)) return null;
        const dx = e.x2 - e.x1;
        const dy = e.y2 - e.y1;
        // pares: salen del centro hacia el contacto; impares: regresan, para que se sienta un intercambio
        const inward = i % 2 === 1;
        const travel = Math.hypot(dx, dy) / SPEED;
        const delay = (light ? i * 0.22 + 1 : 0.2) + ((i * 0.77) % 2.6);
        return (
          <circle
            key={e.to}
            className="network__pulse"
            r={4}
            cx={inward ? e.x2 : e.x1}
            cy={inward ? e.y2 : e.y1}
            style={{
              "--dx": `${inward ? -dx : dx}px`,
              "--dy": `${inward ? -dy : dy}px`,
              // el viaje ocupa ~60 % del ciclo; el resto es pausa
              "--dur": `${(travel / 0.6).toFixed(2)}s`,
              "--delay": `${delay.toFixed(2)}s`,
            } as React.CSSProperties}
          />
        );
      })}
    </g>
  );
}
