import { CASE_CONTACTS } from "../../data/case";
import type { Contact } from "../../engine/real";
import { initials, layoutNetwork, VIEW } from "./layout";

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

describe("initials", () => {
  it("toma la inicial de las dos primeras palabras", () => {
    expect(initials("Ana R.")).toBe("AR");
    expect(initials("Sofía T.")).toBe("ST");
    expect(initials("  mara   luna  perez ")).toBe("ML");
  });
  it("una sola palabra usa una letra y vacío no truena", () => {
    expect(initials("Pepe")).toBe("P");
    expect(initials("")).toBe("?");
  });
});

describe("layoutNetwork · caso compuesto", () => {
  const layout = layoutNetwork(CASE_CONTACTS);

  it("coloca los 11 contactos y 11 conexiones", () => {
    expect(layout.nodes).toHaveLength(11);
    expect(layout.edges).toHaveLength(11);
  });
  it("«Tú» está al centro", () => {
    expect(layout.center).toEqual({ x: VIEW.width / 2, y: VIEW.height / 2 });
  });
  it("cada contacto cae en el anillo de su grado", () => {
    for (const n of layout.nodes) {
      expect(dist(n, layout.center)).toBeCloseTo(layout.rings[n.grade - 1], 5);
    }
  });
  it("grados: 4 de 1º, 5 de 2º y 2 de 3º", () => {
    const count = (g: number) => layout.nodes.filter((n) => n.grade === g).length;
    expect([count(1), count(2), count(3)]).toEqual([4, 5, 2]);
  });
  it("ningún círculo se encima con otro ni con el centro", () => {
    for (const a of layout.nodes) {
      expect(dist(a, layout.center)).toBeGreaterThan(a.r + layout.centerR);
      for (const b of layout.nodes) {
        if (a.id < b.id) expect(dist(a, b)).toBeGreaterThan(a.r + b.r);
      }
    }
  });
  it("todo cabe dentro del área visible", () => {
    for (const n of layout.nodes) {
      expect(n.x - n.r).toBeGreaterThanOrEqual(0);
      expect(n.x + n.r).toBeLessThanOrEqual(VIEW.width);
      expect(n.y - n.r).toBeGreaterThanOrEqual(0);
      expect(n.y + n.r).toBeLessThanOrEqual(VIEW.height);
    }
  });
  it("el tamaño crece con el monto: Sofía (el mayor) es la más grande", () => {
    const biggest = [...layout.nodes].sort((a, b) => b.r - a.r)[0];
    expect(biggest.id).toBe("sofia");
    const ana = layout.nodes.find((n) => n.id === "ana")!;
    const jorge = layout.nodes.find((n) => n.id === "jorge")!;
    expect(ana.r).toBeLessThan(jorge.r); // alianza $0 < proyecto $100,000
  });
  it("es determinista", () => {
    expect(layoutNetwork(CASE_CONTACTS)).toEqual(layout);
  });
});

describe("layoutNetwork · casos borde", () => {
  it("sin contactos solo existe el centro", () => {
    const l = layoutNetwork([]);
    expect(l.nodes).toEqual([]);
    expect(l.edges).toEqual([]);
  });
  it("un solo contacto", () => {
    const l = layoutNetwork([{ id: "a", name: "A", introducedBy: "me", kind: "project", amount: 100 }]);
    expect(l.nodes).toHaveLength(1);
    expect(l.nodes[0].grade).toBe(1);
  });
  it("todos los montos en 0: tamaño mínimo sin NaN", () => {
    const l = layoutNetwork([
      { id: "a", name: "A", introducedBy: "me", kind: "none", amount: 0 },
      { id: "b", name: "B", introducedBy: "a", kind: "alliance", amount: 0 },
    ]);
    for (const n of l.nodes) expect(Number.isFinite(n.r) && Number.isFinite(n.x) && Number.isFinite(n.y)).toBe(true);
  });
  it("presentador desconocido o ciclo no pierde contactos", () => {
    const contacts: Contact[] = [
      { id: "x", name: "X", introducedBy: "nadie", kind: "project", amount: 100 },
      { id: "a", name: "A", introducedBy: "b", kind: "project", amount: 100 },
      { id: "b", name: "B", introducedBy: "a", kind: "project", amount: 100 },
    ];
    expect(layoutNetwork(contacts).nodes).toHaveLength(3);
  });
  it("red profunda (6 generaciones) sigue dentro del área", () => {
    const chain: Contact[] = Array.from({ length: 6 }, (_, i) => ({
      id: `n${i}`, name: `N${i}`, introducedBy: i === 0 ? "me" : `n${i - 1}`, kind: "project" as const, amount: 100_000,
    }));
    const l = layoutNetwork(chain);
    expect(Math.max(...l.nodes.map((n) => n.grade))).toBe(6);
    for (const n of l.nodes) {
      expect(n.x - n.r).toBeGreaterThanOrEqual(0);
      expect(n.x + n.r).toBeLessThanOrEqual(VIEW.width);
    }
  });
});
