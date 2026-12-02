import { initialProjected, projectedReducer } from "../state/projected";
import { projectedCardModel } from "./projectedCard";

describe("projectedCardModel", () => {
  const card = projectedCardModel(initialProjected);

  it("30x con el resumen de la proyección base", () => {
    expect(card.roniText).toBe("30x");
    expect(card.summary).toBe("$5,680,584 proyectados a 3 años con 22 clientes y una inversión de $192,000.");
  });
  it("es de ejemplo, lleva el texto de proyección y no usa contactos reales", () => {
    expect(card.example).toBe(true);
    expect(card.exampleLabel).toBe("PROYECCIÓN DE EJEMPLO");
    expect(card.eyebrow).toBe("MI RONI PROYECTADO · BUSINESS REPUBLIC");
    expect(card.contacts).toEqual([]);
  });
  it("la miniatura usa los clientes por año: 5 / 8 / 9", () => {
    expect(card.projectedCounts).toEqual([5, 8, 9]);
  });
  it("nombre de archivo y título para compartir", () => {
    expect(card.fileName).toBe("mi-roni-proyectado-30x.png");
    expect(card.shareTitle).toBe("Mi RONI proyectado");
  });
  it("sin clientes proyectados no truena", () => {
    const none = projectedReducer(initialProjected, { type: "setInput", key: "closeRate", value: 0 });
    const c = projectedCardModel(none);
    expect(c.roniText).toBe("0x");
    expect(c.projectedCounts).toEqual([0, 0, 0]);
    expect(c.summary).toContain("0 clientes");
  });
});
