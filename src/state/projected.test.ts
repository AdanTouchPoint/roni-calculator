import { EXAMPLE_PROSPECT } from "../data/projected-example";
import type { BrStandards } from "../data/br-standards";
import { effectiveInputs, initialProjected, projectedReducer, stepValid } from "./projected";

describe("estado del flujo proyectado", () => {
  it("arranca con los valores de ejemplo y el modelo «ambos»", () => {
    expect(initialProjected.model).toBe("both");
    expect(initialProjected.product).toBe("");
    expect(initialProjected.inputs).toEqual(EXAMPLE_PROSPECT);
  });
  it("setInput cambia un número; reset vuelve a los valores de ejemplo", () => {
    let s = projectedReducer(initialProjected, { type: "setInput", key: "ticket", value: 250_000 });
    s = projectedReducer(s, { type: "setProduct", value: "Consultoría" });
    expect(s.inputs.ticket).toBe(250_000);
    expect(s.product).toBe("Consultoría");
    expect(projectedReducer(s, { type: "reset" })).toEqual(initialProjected);
  });
});

describe("effectiveInputs", () => {
  it("«por proyecto» ignora la mezcla: 0 % recurrentes", () => {
    const s = projectedReducer(initialProjected, { type: "setModel", model: "project" });
    expect(effectiveInputs(s).recurringShare).toBe(0);
  });
  it("«recurrente»: 100 % recurrentes", () => {
    const s = projectedReducer(initialProjected, { type: "setModel", model: "recurring" });
    expect(effectiveInputs(s).recurringShare).toBe(1);
  });
  it("«ambos» usa el porcentaje capturado", () => {
    const s = projectedReducer(initialProjected, { type: "setInput", key: "recurringShare", value: 0.4 });
    expect(effectiveInputs(s).recurringShare).toBe(0.4);
  });
  it("cambiar de modelo no pierde lo capturado", () => {
    let s = projectedReducer(initialProjected, { type: "setInput", key: "recurringShare", value: 0.4 });
    s = projectedReducer(s, { type: "setModel", model: "project" });
    s = projectedReducer(s, { type: "setModel", model: "both" });
    expect(s.inputs.recurringShare).toBe(0.4);
  });
});

describe("stepValid · producto (paso 2)", () => {
  const withModel = (model: "project" | "recurring" | "both", patch: Partial<typeof EXAMPLE_PROSPECT> = {}) => ({
    ...initialProjected, model, inputs: { ...EXAMPLE_PROSPECT, ...patch },
  });
  it("con los valores de ejemplo es válido en los tres modelos", () => {
    for (const m of ["project", "recurring", "both"] as const) expect(stepValid(2, withModel(m))).toBe(true);
  });
  it("por proyecto exige ticket; el fee no importa", () => {
    expect(stepValid(2, withModel("project", { ticket: 0 }))).toBe(false);
    expect(stepValid(2, withModel("project", { monthlyFee: 0 }))).toBe(true);
  });
  it("recurrente exige fee y duración; el ticket no importa", () => {
    expect(stepValid(2, withModel("recurring", { monthlyFee: 0 }))).toBe(false);
    expect(stepValid(2, withModel("recurring", { contractMonths: 0 }))).toBe(false);
    expect(stepValid(2, withModel("recurring", { ticket: 0 }))).toBe(true);
  });
  it("ambos exige ticket y fee", () => {
    expect(stepValid(2, withModel("both", { ticket: 0 }))).toBe(false);
    expect(stepValid(2, withModel("both", { monthlyFee: 0 }))).toBe(false);
  });
  it("los pasos sin validación propia siempre pasan", () => {
    expect(stepValid(1, initialProjected)).toBe(true);
  });
});

describe("stepValid · exposición (paso 4) e inversión (paso 5)", () => {
  const set = (patch: Partial<typeof EXAMPLE_PROSPECT>) => ({
    ...initialProjected, inputs: { ...EXAMPLE_PROSPECT, ...patch },
  });
  const avg: BrStandards = {
    eventsPerMonth: { average: 3, min: null, max: null },
    contactsPerEvent: { average: 10, min: null, max: null },
    platformMeetingsPerMonth: { average: 2, min: null, max: null },
  };

  it("con los valores de ejemplo hay reuniones y se puede avanzar", () => {
    expect(stepValid(4, initialProjected)).toBe(true);
  });
  it("todo en 0 y sin estándares BR no hay reuniones: no avanza", () => {
    expect(stepValid(4, set({ eventsPerMonth: 0, contactsPerEvent: 0, platformMeetingsPerMonth: 0 }))).toBe(false);
  });
  it("todo en 0 pero con promedio BR sí hay reuniones (usa el promedio)", () => {
    expect(stepValid(4, set({ eventsPerMonth: 0, contactsPerEvent: 0, platformMeetingsPerMonth: 0 }), avg)).toBe(true);
  });
  it("solo reuniones por plataforma también cuenta", () => {
    expect(stepValid(4, set({ eventsPerMonth: 0, platformMeetingsPerMonth: 2 }))).toBe(true);
  });
  it("sin tasa de aceptación pero con plataforma sigue habiendo reuniones", () => {
    expect(stepValid(4, set({ meetingAcceptRate: 0, platformMeetingsPerMonth: 1 }))).toBe(true);
  });
  it("inversión: con membresía o gasto pasa; con 0 y 0 no", () => {
    expect(stepValid(5, initialProjected)).toBe(true);
    expect(stepValid(5, set({ membership: 0 }))).toBe(true);
    expect(stepValid(5, set({ membership: 0, monthlyEventsSpend: 0 }))).toBe(false);
  });
});
