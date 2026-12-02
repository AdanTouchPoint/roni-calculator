import { VIEW } from "../real/layout";

const CENTER_R = 28;
const RINGS = [60, 110, 160];
const MAX_R = 15;

export interface ProjectedNode {
  id: string;
  /** 1–3: año en que se enciende */
  year: 1 | 2 | 3;
  x: number;
  y: number;
  r: number;
  /** id del nodo del año anterior que lo refirió; null = cuelga del centro */
  parent: string | null;
}

export interface ProjectedLayout {
  center: { x: number; y: number };
  centerR: number;
  rings: number[];
  nodes: ProjectedNode[];
  edges: { to: string; x1: number; y1: number; x2: number; y2: number }[];
}

/**
 * Clientes (con fracciones) de cada año → nodos de cada año.
 * Se redondea el acumulado, así la suma siempre es el total redondeado (22, no 5+8+9 por azar).
 */
export const nodesPerYear = (clientsPerYear: readonly number[]): number[] => {
  let cumulative = 0;
  let drawn = 0;
  return clientsPerYear.map((clients) => {
    cumulative += Math.max(0, clients);
    const target = Math.round(cumulative);
    const count = Math.max(0, target - drawn);
    drawn += count;
    return count;
  });
};

/** Red radial: un anillo por año; cada nodo cuelga de uno del anillo anterior. */
export const layoutProjectedNetwork = (counts: readonly number[]): ProjectedLayout => {
  const center = { x: VIEW.width / 2, y: VIEW.height / 2 };
  const nodes: ProjectedNode[] = [];

  counts.slice(0, 3).forEach((count, i) => {
    const year = (i + 1) as 1 | 2 | 3;
    const ring = RINGS[i];
    const previous = nodes.filter((n) => n.year === year - 1);
    const r = Math.max(3, Math.min(MAX_R, 0.4 * ((2 * Math.PI * ring) / Math.max(count, 1))));
    for (let k = 0; k < count; k++) {
      const angle = -Math.PI / 2 + (2 * Math.PI * k) / count;
      nodes.push({
        id: `y${year}-${k}`,
        year,
        x: center.x + ring * Math.cos(angle),
        y: center.y + ring * Math.sin(angle),
        r,
        // grupos contiguos de hijos por padre, para que las líneas no se crucen
        parent: previous.length ? previous[Math.floor((k * previous.length) / count)].id : null,
      });
    }
  });

  const byId = new Map(nodes.map((n) => [n.id, n]));
  const edges = nodes.map((n) => {
    const from = n.parent ? byId.get(n.parent)! : center;
    return { to: n.id, x1: from.x, y1: from.y, x2: n.x, y2: n.y };
  });

  return { center, centerR: CENTER_R, rings: RINGS, nodes, edges };
};
