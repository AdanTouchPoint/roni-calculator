import { CASE_ASSUMPTIONS, CASE_CONTACTS } from "../data/case";
import { initialReal, realReducer, ORIGINS } from "./real";

describe("estado del flujo real", () => {
  it("empieza vacío con los valores sugeridos del wireframe", () => {
    expect(initialReal).toMatchObject({
      mode: null, origin: ORIGINS[0], startYear: 2022, membership: 40_000, monthlyEvents: 2_000, contacts: [],
    });
  });
  it("startOwn parte de cero con valores sugeridos y sin contactos", () => {
    const s = realReducer({ ...initialReal, contacts: [...CASE_CONTACTS] }, { type: "startOwn" });
    expect(s.mode).toBe("own");
    expect(s.contacts).toEqual([]);
    expect(s.membership).toBe(CASE_ASSUMPTIONS.membership);
  });
  it("startDemo carga el caso compuesto con sus 11 contactos", () => {
    const s = realReducer(initialReal, { type: "startDemo" });
    expect(s.mode).toBe("demo");
    expect(s.contacts).toHaveLength(11);
    expect(s.startYear).toBe(2022);
    expect(s.monthlyEvents).toBe(2_000);
  });
  it("setField actualiza un campo", () => {
    const s = realReducer(initialReal, { type: "setField", field: "membership", value: 150_000 });
    expect(s.membership).toBe(150_000);
  });
  it("setField acepta el origen", () => {
    const s = realReducer(initialReal, { type: "setField", field: "origin", value: ORIGINS[2] });
    expect(s.origin).toBe("Summit");
  });
  it("addContact agrega con id único y consecutivo", () => {
    let s = realReducer(initialReal, { type: "startOwn" });
    s = realReducer(s, { type: "addContact", contact: { name: "Ana R.", introducedBy: "me", kind: "alliance", amount: 0 } });
    s = realReducer(s, { type: "addContact", contact: { name: "Luis M.", introducedBy: "c1", kind: "project", amount: 100_000 } });
    expect(s.contacts.map((c) => c.id)).toEqual(["c1", "c2"]);
    expect(s.contacts[1]).toMatchObject({ name: "Luis M.", introducedBy: "c1" });
  });
  it("addContact en la demo no choca con los ids del caso", () => {
    let s = realReducer(initialReal, { type: "startDemo" });
    s = realReducer(s, { type: "addContact", contact: { name: "Nuevo", introducedBy: "me", kind: "none", amount: 0 } });
    expect(s.contacts).toHaveLength(12);
    expect(new Set(s.contacts.map((c) => c.id)).size).toBe(12);
  });
  it("openChain recuerda el contacto y de dónde venimos; empezar de nuevo lo limpia", () => {
    let s = realReducer(initialReal, { type: "startDemo" });
    s = realReducer(s, { type: "openChain", id: "ana", from: 5 });
    expect(s.chain).toEqual({ id: "ana", from: 5 });
    expect(realReducer(s, { type: "startOwn" }).chain).toBeNull();
  });
  it("cut guarda el contacto cortado, null restaura y empezar de nuevo lo limpia", () => {
    let s = realReducer(initialReal, { type: "startDemo" });
    expect(s.cut).toBeNull();
    s = realReducer(s, { type: "cut", id: "ana" });
    expect(s.cut).toBe("ana");
    expect(realReducer(s, { type: "cut", id: null }).cut).toBeNull();
    expect(realReducer(s, { type: "startOwn" }).cut).toBeNull();
  });
});
