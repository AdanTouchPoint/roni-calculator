import { contactTotal, initialsOf, ME, type Contact, type ContactKind } from "../../engine/real";

/** Área de dibujo (unidades del viewBox del SVG). */
export const VIEW = { width: 390, height: 420 } as const;

const CENTER_R = 28;
const MIN_R = 11;
const MAX_R = 26;
/** radio del anillo más externo medido desde el centro, deja margen para el círculo más grande */
const OUTER_RING = 160;
const MIN_GRADES = 3;

export interface LaidOutNode {
  id: string;
  name: string;
  initials: string;
  kind: ContactKind;
  total: number;
  grade: number;
  x: number;
  y: number;
  r: number;
}

export interface Layout {
  center: { x: number; y: number };
  centerR: number;
  /** radio de cada anillo, índice 0 = 1er grado */
  rings: number[];
  nodes: LaidOutNode[];
  edges: { from: string; to: string; x1: number; y1: number; x2: number; y2: number }[];
}

export const initials = initialsOf;

/**
 * Árbol radial: «Tú» al centro, un anillo por grado. Cada subárbol recibe un sector
 * de ángulo proporcional a sus hojas; el contacto va en el centro de su sector.
 * El tamaño del círculo crece con la raíz del monto (el área es proporcional al monto).
 */
export const layoutNetwork = (contacts: readonly Contact[]): Layout => {
  const center = { x: VIEW.width / 2, y: VIEW.height / 2 };
  const byId = new Map(contacts.map((c) => [c.id, c]));
  const children = new Map<string, Contact[]>();
  const roots: Contact[] = [];
  for (const c of contacts) {
    if (c.introducedBy !== ME && byId.has(c.introducedBy) && c.introducedBy !== c.id) {
      children.set(c.introducedBy, [...(children.get(c.introducedBy) ?? []), c]);
    } else {
      roots.push(c);
    }
  }

  // Contactos en un ciclo no cuelgan de ninguna raíz: se rompe el ciclo en el primero.
  const reachable = new Set<string>();
  const mark = (c: Contact) => {
    if (reachable.has(c.id)) return;
    reachable.add(c.id);
    (children.get(c.id) ?? []).forEach(mark);
  };
  roots.forEach(mark);
  for (const c of contacts) {
    if (!reachable.has(c.id)) {
      roots.push(c);
      mark(c);
    }
  }

  const leafCache = new Map<string, number>();
  const leaves = (c: Contact, seen = new Set<string>()): number => {
    const cached = leafCache.get(c.id);
    if (cached !== undefined) return cached;
    seen.add(c.id);
    const kids = (children.get(c.id) ?? []).filter((k) => !seen.has(k.id));
    const n = kids.length === 0 ? 1 : kids.reduce((sum, k) => sum + leaves(k, seen), 0);
    leafCache.set(c.id, n);
    return n;
  };

  const maxTotal = Math.max(0, ...contacts.map(contactTotal));
  const radius = (total: number) =>
    maxTotal > 0 ? MIN_R + (MAX_R - MIN_R) * Math.sqrt(total / maxTotal) : MIN_R;

  const placed: { c: Contact; grade: number; angle: number; parent: string | null }[] = [];
  const visited = new Set<string>();
  const place = (list: Contact[], grade: number, start: number, end: number, parent: string | null) => {
    const weight = list.reduce((sum, c) => sum + leaves(c), 0);
    let cursor = start;
    for (const c of list) {
      if (visited.has(c.id)) continue;
      visited.add(c.id);
      const span = ((end - start) * leaves(c)) / weight;
      placed.push({ c, grade, angle: cursor + span / 2, parent });
      place(children.get(c.id) ?? [], grade + 1, cursor, cursor + span, c.id);
      cursor += span;
    }
  };
  const FULL = Math.PI * 2;
  place(roots, 1, -Math.PI / 2, -Math.PI / 2 + FULL, null);

  const maxGrade = Math.max(MIN_GRADES, ...placed.map((p) => p.grade));
  const rings = Array.from({ length: maxGrade }, (_, i) => (OUTER_RING * (i + 1)) / maxGrade);

  const nodes: LaidOutNode[] = placed.map(({ c, grade, angle }) => {
    const total = contactTotal(c);
    return {
      id: c.id, name: c.name, initials: initials(c.name), kind: c.kind, total, grade,
      x: center.x + rings[grade - 1] * Math.cos(angle),
      y: center.y + rings[grade - 1] * Math.sin(angle),
      r: radius(total),
    };
  });

  const pos = new Map(nodes.map((n) => [n.id, n]));
  const edges = placed.map(({ c, parent }) => {
    const to = pos.get(c.id)!;
    const from = parent ? pos.get(parent)! : center;
    return { from: parent ?? ME, to: c.id, x1: from.x, y1: from.y, x2: to.x, y2: to.y };
  });

  return { center, centerR: CENTER_R, rings, nodes, edges };
};
