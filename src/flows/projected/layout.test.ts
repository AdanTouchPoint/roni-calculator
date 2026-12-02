import { layoutProjectedNetwork, nodesPerYear } from "./layout";
import { VIEW } from "../real/layout";

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

describe("nodesPerYear", () => {
  it("redondea el acumulado: 4.68 / 8.112 / 9.4848 → 5 / 8 / 9 (22 en total)", () => {
    expect(nodesPerYear([4.68, 8.112, 9.4848])).toEqual([5, 8, 9]);
  });
  it("la suma siempre es el total redondeado, aunque cada año no lo sea", () => {
    const counts = nodesPerYear([0.4, 0.4, 0.4]); // 1.2 en total → 1
    expect(counts.reduce((a, b) => a + b, 0)).toBe(1);
    expect(nodesPerYear([2.5, 2.5, 2.5]).reduce((a, b) => a + b, 0)).toBe(8); // 7.5 → 8
  });
  it("sin clientes no hay nodos; ningún año es negativo", () => {
    expect(nodesPerYear([0, 0, 0])).toEqual([0, 0, 0]);
    expect(nodesPerYear([0, 3, 0]).every((n) => n >= 0)).toBe(true);
  });
});

describe("layoutProjectedNetwork · ejemplo 5 / 8 / 9", () => {
  const layout = layoutProjectedNetwork([5, 8, 9]);

  it("22 nodos y 22 conexiones", () => {
    expect(layout.nodes).toHaveLength(22);
    expect(layout.edges).toHaveLength(22);
  });
  it("cada nodo está en el anillo de su año", () => {
    for (const n of layout.nodes) expect(dist(n, layout.center)).toBeCloseTo(layout.rings[n.year - 1], 5);
  });
  it("nada se encima ni se sale del área", () => {
    for (const a of layout.nodes) {
      expect(a.x - a.r).toBeGreaterThanOrEqual(0);
      expect(a.x + a.r).toBeLessThanOrEqual(VIEW.width);
      expect(a.y - a.r).toBeGreaterThanOrEqual(0);
      expect(a.y + a.r).toBeLessThanOrEqual(VIEW.height);
      expect(dist(a, layout.center)).toBeGreaterThan(a.r + layout.centerR);
      for (const b of layout.nodes) if (a.id < b.id) expect(dist(a, b)).toBeGreaterThan(a.r + b.r);
    }
  });
  it("los del año 1 cuelgan del centro; los demás de un nodo del año anterior", () => {
    const byId = new Map(layout.nodes.map((n) => [n.id, n]));
    for (const n of layout.nodes) {
      if (n.year === 1) expect(n.parent).toBeNull();
      else expect(byId.get(n.parent!)!.year).toBe(n.year - 1);
    }
  });
  it("es determinista", () => {
    expect(layoutProjectedNetwork([5, 8, 9])).toEqual(layout);
  });
});

describe("layoutProjectedNetwork · casos borde", () => {
  it("sin nodos solo existe el centro", () => {
    expect(layoutProjectedNetwork([0, 0, 0]).nodes).toEqual([]);
  });
  it("el año 1 vacío: los del año 2 cuelgan del centro", () => {
    const l = layoutProjectedNetwork([0, 3, 2]);
    expect(l.nodes.filter((n) => n.year === 2).every((n) => n.parent === null)).toBe(true);
    expect(l.nodes.filter((n) => n.year === 3).every((n) => n.parent !== null)).toBe(true);
  });
  it("una red grande (30 / 40 / 50) sigue sin encimarse", () => {
    const l = layoutProjectedNetwork([30, 40, 50]);
    expect(l.nodes).toHaveLength(120);
    for (const a of l.nodes) for (const b of l.nodes) if (a.id < b.id) expect(dist(a, b)).toBeGreaterThan(a.r + b.r - 0.001);
  });
});
