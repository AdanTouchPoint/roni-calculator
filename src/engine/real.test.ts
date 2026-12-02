import { CASE_ASSUMPTIONS, CASE_CONTACTS, CASE_INVESTMENT } from "../data/case";
import {
  ancestorsOf,
  annualInvestment,
  chainOf,
  countByKind,
  mostValuable,
  periodYears,
  sinceIndex,
  contactTotal,
  cutContacts,
  descendantIds,
  generations,
  grade,
  introducedShare,
  networkBusiness,
  networkOff,
  periodInvestment,
  roni,
  type Contact,
} from "./real";

const byName = (name: string) => {
  const c = CASE_CONTACTS.find((x) => x.name === name);
  if (!c) throw new Error(`Contacto no encontrado: ${name}`);
  return c.id;
};

describe("contactTotal", () => {
  it("alianza no compra nada", () => {
    expect(contactTotal({ id: "a", name: "A", introducedBy: "me", kind: "alliance", amount: 0 })).toBe(0);
  });
  it("proyecto es un monto único", () => {
    expect(contactTotal({ id: "a", name: "A", introducedBy: "me", kind: "project", amount: 100_000 })).toBe(100_000);
  });
  it("recurrente es fee mensual × meses", () => {
    expect(contactTotal({ id: "a", name: "A", introducedBy: "me", kind: "recurring", amount: 60_000, months: 24 })).toBe(1_440_000);
  });
  it("«aún nada» no suma negocio", () => {
    expect(contactTotal({ id: "a", name: "A", introducedBy: "me", kind: "none", amount: 999 })).toBe(0);
  });
  it("recurrente sin meses vale 0", () => {
    expect(contactTotal({ id: "a", name: "A", introducedBy: "me", kind: "recurring", amount: 60_000 })).toBe(0);
  });
});

describe("inversión", () => {
  it("inversión anual del caso = $124,000", () => {
    expect(annualInvestment(100_000, 2_000)).toBe(124_000);
  });
  it("inversión del periodo (4 años) = $496,000 con la membresía de la presentación original", () => {
    expect(periodInvestment(124_000, 4)).toBe(496_000);
  });
  it("el caso usa membresía de $40,000: inversión anual $64,000 y del periodo $256,000", () => {
    expect(CASE_ASSUMPTIONS.membership).toBe(40_000);
    expect(CASE_INVESTMENT.annual).toBe(64_000);
    expect(CASE_INVESTMENT.period).toBe(256_000);
  });
});

describe("caso compuesto", () => {
  it("tiene 11 contactos: 5 proyectos, 4 recurrentes y 2 alianzas", () => {
    expect(CASE_CONTACTS).toHaveLength(11);
    const count = (k: Contact["kind"]) => CASE_CONTACTS.filter((c) => c.kind === k).length;
    expect(count("project")).toBe(5);
    expect(count("recurring")).toBe(4);
    expect(count("alliance")).toBe(2);
  });
  it("negocio generado = $6,980,000", () => {
    expect(networkBusiness(CASE_CONTACTS)).toBe(6_980_000);
  });
  it("RONI del caso = 27x (6,980,000 ÷ 256,000)", () => {
    const value = roni(networkBusiness(CASE_CONTACTS), CASE_INVESTMENT.period);
    expect(value).toBeCloseTo(27.266, 3);
    expect(Math.round(value)).toBe(27);
  });
  it("con la membresía original de $100,000 el mismo caso daba 14x", () => {
    expect(Math.round(roni(networkBusiness(CASE_CONTACTS), 496_000))).toBe(14);
  });
  it("88 % del negocio vino de contactos presentados", () => {
    expect(Math.round(introducedShare(CASE_CONTACTS) * 100)).toBe(88);
  });
  it("grados: Ana 1º, Luis 2º, Dario 3º", () => {
    expect(grade(CASE_CONTACTS, byName("Ana R."))).toBe(1);
    expect(grade(CASE_CONTACTS, byName("Luis M."))).toBe(2);
    expect(grade(CASE_CONTACTS, byName("Dario K."))).toBe(3);
  });
});

describe("RONI espejo", () => {
  it("Ana R. abrió 3 contactos", () => {
    expect(descendantIds(CASE_CONTACTS, byName("Ana R."))).toHaveLength(3);
  });
  it("sin Ana R.: −$4,420,000 y la red baja a $2,560,000", () => {
    const cut = cutContacts(CASE_CONTACTS, [byName("Ana R.")]);
    expect(cut.lost).toBe(4_420_000);
    expect(cut.remaining).toBe(2_560_000);
    expect(cut.removedIds).toHaveLength(4);
  });
  it("cortar un contacto hoja solo quita su propio monto", () => {
    const cut = cutContacts(CASE_CONTACTS, [byName("Bea C.")]);
    expect(cut.lost).toBe(100_000);
    expect(cut.remaining).toBe(6_880_000);
  });
  it("cortar dos contactos no cuenta dos veces lo compartido", () => {
    const cut = cutContacts(CASE_CONTACTS, [byName("Ana R."), byName("Sofía T.")]);
    expect(cut.lost).toBe(4_420_000);
  });
  it("cortar nada no pierde nada", () => {
    const cut = cutContacts(CASE_CONTACTS, []);
    expect(cut.lost).toBe(0);
    expect(cut.remaining).toBe(6_980_000);
  });
  it("apagar la red: lo ahorrado ($256,000) vs lo que no existiría ($6,980,000)", () => {
    const off = networkOff(CASE_CONTACTS, CASE_INVESTMENT.period);
    expect(off.saved).toBe(256_000);
    expect(off.lost).toBe(6_980_000);
    expect(Math.round(off.ratio)).toBe(27);
  });
});

describe("casos borde", () => {
  it("red vacía: negocio 0, RONI 0 y 0 % presentados", () => {
    expect(networkBusiness([])).toBe(0);
    expect(roni(0, 496_000)).toBe(0);
    expect(introducedShare([])).toBe(0);
  });
  it("RONI con inversión 0 no divide por cero", () => {
    expect(roni(1_000, 0)).toBe(0);
  });
  it("un presentador desconocido no rompe y cuenta como 1º grado", () => {
    const orphan: Contact[] = [{ id: "x", name: "X", introducedBy: "nadie", kind: "project", amount: 100 }];
    expect(grade(orphan, "x")).toBe(1);
    expect(networkBusiness(orphan)).toBe(100);
  });
  it("un ciclo de presentadores no se cuelga", () => {
    const loop: Contact[] = [
      { id: "a", name: "A", introducedBy: "b", kind: "project", amount: 100 },
      { id: "b", name: "B", introducedBy: "a", kind: "project", amount: 200 },
    ];
    expect(descendantIds(loop, "a")).toEqual(["b"]);
    expect(cutContacts(loop, ["a"]).lost).toBe(300);
  });
});

describe("generations", () => {
  it("el caso compuesto tiene 3 generaciones", () => {
    expect(generations(CASE_CONTACTS)).toBe(3);
  });
  it("sin contactos son 0", () => {
    expect(generations([])).toBe(0);
  });
});

describe("chainOf", () => {
  it("la cadena de Ana R.: ella, Luis, Sofía y Dario, en orden de árbol", () => {
    expect(chainOf(CASE_CONTACTS, "ana").map((c) => c.id)).toEqual(["ana", "luis", "sofia", "dario"]);
  });
  it("un contacto hoja solo se tiene a sí mismo", () => {
    expect(chainOf(CASE_CONTACTS, "bea").map((c) => c.id)).toEqual(["bea"]);
  });
  it("id inexistente → vacío", () => {
    expect(chainOf(CASE_CONTACTS, "zzz")).toEqual([]);
  });
  it("un ciclo no se cuelga", () => {
    const loop: Contact[] = [
      { id: "a", name: "A", introducedBy: "b", kind: "project", amount: 1 },
      { id: "b", name: "B", introducedBy: "a", kind: "project", amount: 1 },
    ];
    expect(chainOf(loop, "a").map((c) => c.id)).toEqual(["a", "b"]);
  });
});

describe("mostValuable", () => {
  it("caso compuesto: Ana R. no compró nada, abrió 3 contactos y $4,420,000", () => {
    const top = mostValuable(CASE_CONTACTS)!;
    expect(top.contact.name).toBe("Ana R.");
    expect(top.own).toBe(0);
    expect(top.opened).toBe(3);
    expect(top.chain).toBe(4_420_000);
  });
  it("sin negocio no hay contacto valioso", () => {
    expect(mostValuable([])).toBeNull();
    expect(mostValuable([{ id: "a", name: "A", introducedBy: "me", kind: "alliance", amount: 0 }])).toBeNull();
  });
  it("en empate gana el de menor grado (no su descendiente)", () => {
    const tie: Contact[] = [
      { id: "a", name: "A", introducedBy: "me", kind: "alliance", amount: 0 },
      { id: "b", name: "B", introducedBy: "a", kind: "project", amount: 100 },
    ];
    expect(mostValuable(tie)!.contact.id).toBe("a");
  });
  it("un contacto que sí compró y no abrió a nadie", () => {
    const solo: Contact[] = [{ id: "a", name: "A", introducedBy: "me", kind: "project", amount: 100 }];
    expect(mostValuable(solo)).toMatchObject({ own: 100, opened: 0, chain: 100 });
  });
});

describe("periodYears y conteos", () => {
  it("de 2022 a 2025 son 4 años; el mismo año cuenta 1; futuro no baja de 1", () => {
    expect(periodYears(2022, 2025)).toBe(4);
    expect(periodYears(2026, 2026)).toBe(1);
    expect(periodYears(2030, 2026)).toBe(1);
  });
  it("conteos del caso: 5 proyectos, 4 recurrentes", () => {
    expect(countByKind(CASE_CONTACTS, "project")).toBe(5);
    expect(countByKind(CASE_CONTACTS, "recurring")).toBe(4);
  });
});

describe("ancestorsOf", () => {
  it("Dario K.: Ana R. y Sofía T., de la raíz al presentador", () => {
    expect(ancestorsOf(CASE_CONTACTS, "dario").map((c) => c.id)).toEqual(["ana", "sofia"]);
  });
  it("un contacto directo no tiene ancestros", () => {
    expect(ancestorsOf(CASE_CONTACTS, "ana")).toEqual([]);
  });
  it("presentador desconocido o id inexistente → vacío", () => {
    expect(ancestorsOf([{ id: "x", name: "X", introducedBy: "nadie", kind: "none", amount: 0 }], "x")).toEqual([]);
    expect(ancestorsOf(CASE_CONTACTS, "zzz")).toEqual([]);
  });
  it("un ciclo no se cuelga", () => {
    const loop: Contact[] = [
      { id: "a", name: "A", introducedBy: "b", kind: "project", amount: 1 },
      { id: "b", name: "B", introducedBy: "a", kind: "project", amount: 1 },
    ];
    expect(ancestorsOf(loop, "a").map((c) => c.id)).toEqual(["b"]);
  });
});

describe("sinceIndex", () => {
  it("ordena fechas por año y mes", () => {
    expect(sinceIndex({ month: 12, year: 2022 })).toBeLessThan(sinceIndex({ month: 1, year: 2023 }));
    expect(sinceIndex({ month: 4, year: 2022 })).toBeLessThan(sinceIndex({ month: 7, year: 2022 }));
  });
});
