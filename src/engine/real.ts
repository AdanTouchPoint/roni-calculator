/** Motor del RONI real y del RONI espejo. Funciones puras, sin UI. Montos en MXN enteros. */

export const ME = "me";

/** alliance: no compra pero abre contactos; none: aún sin negocio */
export type ContactKind = "alliance" | "project" | "recurring" | "none";

/** Mes (1–12) y año en que se conoció al contacto. */
export interface Since {
  month: number;
  year: number;
}

export interface Contact {
  id: string;
  name: string;
  /** id del contacto que lo presentó, o "me" si lo conoció el usuario directamente */
  introducedBy: string;
  kind: ContactKind;
  /** proyecto: monto único; recurrente: fee mensual; alianza: ignorado */
  amount: number;
  /** solo recurrente: meses de contrato */
  months?: number;
  /** cuándo se conoció */
  since?: Since;
}

/** Para comparar fechas: mes absoluto. */
export const sinceIndex = (s: Since): number => s.year * 12 + (s.month - 1);

export interface CutResult {
  removedIds: string[];
  /** negocio que desaparece */
  lost: number;
  /** negocio que sobrevive */
  remaining: number;
}

export interface NetworkOffResult {
  /** lo que se habría ahorrado sin invertir */
  saved: number;
  /** negocio que no existiría */
  lost: number;
  /** negocio perdido ÷ ahorro (veces) */
  ratio: number;
}

export const contactTotal = (c: Contact): number => {
  if (c.kind === "project") return c.amount;
  if (c.kind === "recurring") return c.amount * (c.months ?? 0);
  return 0;
};

/** Generaciones de la red: el grado más profundo (0 si no hay contactos). */
export const generations = (contacts: readonly Contact[]): number =>
  contacts.reduce((max, c) => Math.max(max, grade(contacts, c.id)), 0);

export const annualInvestment = (membership: number, monthlyEvents: number): number =>
  membership + monthlyEvents * 12;

export const periodInvestment = (annual: number, years: number): number => annual * years;

export const networkBusiness = (contacts: readonly Contact[]): number =>
  contacts.reduce((sum, c) => sum + contactTotal(c), 0);

/** RONI = negocio ÷ inversión. Con inversión 0 devuelve 0. */
export const roni = (business: number, investment: number): number =>
  investment > 0 ? business / investment : 0;

/** Fracción (0–1) del negocio que vino de contactos presentados por otros contactos. */
export const introducedShare = (contacts: readonly Contact[]): number => {
  const total = networkBusiness(contacts);
  if (total === 0) return 0;
  const introduced = contacts.filter((c) => c.introducedBy !== ME);
  return networkBusiness(introduced) / total;
};

const childrenIndex = (contacts: readonly Contact[]): Map<string, string[]> => {
  const index = new Map<string, string[]>();
  for (const c of contacts) {
    const siblings = index.get(c.introducedBy);
    if (siblings) siblings.push(c.id);
    else index.set(c.introducedBy, [c.id]);
  }
  return index;
};

/** Todos los contactos que nacieron del contacto dado (hijos, nietos…), sin incluirlo. */
export const descendantIds = (contacts: readonly Contact[], id: string): string[] => {
  const children = childrenIndex(contacts);
  const seen = new Set<string>([id]);
  const queue = [id];
  const out: string[] = [];
  while (queue.length) {
    for (const child of children.get(queue.shift()!) ?? []) {
      if (seen.has(child)) continue;
      seen.add(child);
      out.push(child);
      queue.push(child);
    }
  }
  return out;
};

/** Grado de separación: 1º = lo conoces tú; 2º = lo presentó un 1º… Presentador desconocido = 1º. */
export const grade = (contacts: readonly Contact[], id: string): number => {
  const byId = new Map(contacts.map((c) => [c.id, c]));
  const seen = new Set<string>();
  let depth = 1;
  let current = byId.get(id);
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    const parent = byId.get(current.introducedBy);
    if (!parent) break;
    depth += 1;
    current = parent;
  }
  return depth;
};

/** Corta uno o varios contactos junto con todo lo que nació de ellos. */
export const cutContacts = (contacts: readonly Contact[], ids: readonly string[]): CutResult => {
  const removed = new Set<string>();
  for (const id of ids) {
    if (!contacts.some((c) => c.id === id)) continue;
    removed.add(id);
    for (const d of descendantIds(contacts, id)) removed.add(d);
  }
  const lost = networkBusiness(contacts.filter((c) => removed.has(c.id)));
  return { removedIds: [...removed], lost, remaining: networkBusiness(contacts) - lost };
};

/** Apagar toda la red: compara lo que se ahorraba con el negocio que no existiría. */
export const networkOff = (contacts: readonly Contact[], investment: number): NetworkOffResult => {
  const lost = networkBusiness(contacts);
  return { saved: investment, lost, ratio: roni(lost, investment) };
};

/** El contacto y todo lo que nació de él, en orden de árbol (el contacto primero). */
export const chainOf = (contacts: readonly Contact[], id: string): Contact[] => {
  const root = contacts.find((c) => c.id === id);
  if (!root) return [];
  const children = childrenIndex(contacts);
  const seen = new Set<string>([id]);
  const out: Contact[] = [root];
  const walk = (parentId: string) => {
    for (const childId of children.get(parentId) ?? []) {
      if (seen.has(childId)) continue;
      seen.add(childId);
      out.push(contacts.find((c) => c.id === childId)!);
      walk(childId);
    }
  };
  walk(id);
  return out;
};

export interface ValuableContact {
  contact: Contact;
  /** lo que el propio contacto compró */
  own: number;
  /** negocio del contacto más todo lo que nació de él */
  chain: number;
  /** cuántos contactos abrió */
  opened: number;
}

/** Contacto cuya cadena vale más; en empate gana el de menor grado y luego el primero. null si no hay negocio. */
export const mostValuable = (contacts: readonly Contact[]): ValuableContact | null => {
  let best: ValuableContact | null = null;
  let bestGrade = Infinity;
  for (const contact of contacts) {
    const chain = chainOf(contacts, contact.id);
    const value = networkBusiness(chain);
    const g = grade(contacts, contact.id);
    if (value > (best?.chain ?? 0) || (best && value === best.chain && value > 0 && g < bestGrade)) {
      best = { contact, own: contactTotal(contact), chain: value, opened: chain.length - 1 };
      bestGrade = g;
    }
  }
  return best;
};

/** Años del periodo de una red propia: del año de ingreso al año actual, ambos incluidos (mínimo 1). */
export const periodYears = (startYear: number, currentYear: number): number =>
  Math.max(1, currentYear - startYear + 1);

export const countByKind = (contacts: readonly Contact[], kind: ContactKind): number =>
  contacts.filter((c) => c.kind === kind).length;

/** Iniciales de un nombre: "Ana R." → "AR". */
export const initialsOf = (name: string): string => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return words.length === 0 ? "?" : words.slice(0, 2).map((w) => w[0].toUpperCase()).join("");
};

/** Cadena de presentadores hacia atrás, de la raíz al presentador directo (sin incluir al contacto). */
export const ancestorsOf = (contacts: readonly Contact[], id: string): Contact[] => {
  const byId = new Map(contacts.map((c) => [c.id, c]));
  const out: Contact[] = [];
  const seen = new Set<string>([id]);
  let parent = byId.get(byId.get(id)?.introducedBy ?? "");
  while (parent && !seen.has(parent.id)) {
    seen.add(parent.id);
    out.unshift(parent);
    parent = byId.get(parent.introducedBy);
  }
  return out;
};
