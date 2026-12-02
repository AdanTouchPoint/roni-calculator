import { CASE_CONTACTS } from "../data/case";
import { initialReal, realReducer, type RealState } from "../state/real";
import { cardFileName, cardModel } from "./card";

const demo: RealState = realReducer(initialReal, { type: "startDemo" });

describe("cardModel · caso compuesto", () => {
  const card = cardModel(demo, 2026);

  it("27x sobre $6,980,000 desde 2022", () => {
    expect(card.roniText).toBe("27x");
    expect(card.business).toBe(6_980_000);
    expect(card.startYear).toBe(2022);
  });
  it("88 % vino de personas que presentaron", () => {
    expect(card.introducedPct).toBe(88);
  });
  it("el resumen coincide con el wireframe", () => {
    expect(card.summary).toBe("$6,980,000 en negocio desde 2022. El 88% vino de personas que me presentaron.");
  });
  it("marca los datos como ejemplo en la demo", () => {
    expect(card.example).toBe(true);
    expect(card.contacts).toHaveLength(CASE_CONTACTS.length);
  });
});

describe("cardModel · red propia", () => {
  const own = (patch: Partial<RealState>): RealState => ({ ...realReducer(initialReal, { type: "startOwn" }), ...patch });

  it("no es ejemplo y usa los años de ingreso hasta hoy", () => {
    const card = cardModel(
      own({ contacts: [{ id: "a", name: "A", introducedBy: "me", kind: "project", amount: 1_240_000 }] }),
      2026,
    );
    expect(card.example).toBe(false);
    // inversión: 64,000 × 5 años (2022–2026) = 320,000 → 3.9x ≈ 4x
    expect(card.roniText).toBe("4x");
    expect(card.summary).toBe("$1,240,000 en negocio desde 2022.");
  });
  it("sin negocio: mensaje neutro y 0x", () => {
    const card = cardModel(own({ contacts: [{ id: "a", name: "A", introducedBy: "me", kind: "alliance", amount: 0 }] }), 2026);
    expect(card.roniText).toBe("0x");
    expect(card.summary).toBe("Todavía sin negocio registrado. Cada contacto cuenta.");
  });
  it("sin contactos tampoco truena", () => {
    const card = cardModel(own({}), 2026);
    expect(card.roniText).toBe("0x");
    expect(card.introducedPct).toBe(0);
  });
});

describe("cardFileName", () => {
  it("es un png con el RONI", () => {
    expect(cardFileName(cardModel(demo, 2026))).toBe("mi-roni-27x.png");
  });
});
