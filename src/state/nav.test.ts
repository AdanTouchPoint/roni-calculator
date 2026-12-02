import { initialNav, navReducer, STEP_COUNT } from "./nav";

describe("navegación", () => {
  it("arranca en el inicio", () => {
    expect(initialNav).toEqual({ flow: "home", step: 1 });
  });
  it("start entra al paso 1 del flujo elegido", () => {
    expect(navReducer(initialNav, { type: "start", flow: "real" })).toEqual({ flow: "real", step: 1 });
    expect(navReducer(initialNav, { type: "start", flow: "projected" })).toEqual({ flow: "projected", step: 1 });
  });
  it("next avanza y se detiene en el último paso", () => {
    let s = navReducer(initialNav, { type: "start", flow: "projected" });
    for (let i = 0; i < 20; i++) s = navReducer(s, { type: "next" });
    expect(s.step).toBe(STEP_COUNT.projected);
  });
  it("el flujo real tiene 10 pasos y el proyectado 9", () => {
    expect(STEP_COUNT).toEqual({ real: 10, projected: 9 });
  });
  it("back retrocede y en el paso 1 regresa al inicio", () => {
    let s = navReducer(initialNav, { type: "start", flow: "real" });
    s = navReducer(s, { type: "next" });
    expect(navReducer(s, { type: "back" })).toEqual({ flow: "real", step: 1 });
    expect(navReducer({ flow: "real", step: 1 }, { type: "back" })).toEqual(initialNav);
  });
  it("goTo salta a un paso válido e ignora los inválidos", () => {
    const s = navReducer(initialNav, { type: "start", flow: "real" });
    expect(navReducer(s, { type: "goTo", step: 5 }).step).toBe(5);
    expect(navReducer(s, { type: "goTo", step: 11 })).toEqual(s);
    expect(navReducer(s, { type: "goTo", step: 0 })).toEqual(s);
  });
  it("goHome vuelve al inicio desde cualquier punto", () => {
    expect(navReducer({ flow: "projected", step: 4 }, { type: "goHome" })).toEqual(initialNav);
  });
  it("next y back en el inicio no hacen nada", () => {
    expect(navReducer(initialNav, { type: "next" })).toEqual(initialNav);
    expect(navReducer(initialNav, { type: "back" })).toEqual(initialNav);
  });
});
