import { realBackStep } from "./back";

describe("realBackStep", () => {
  it("desde el paso 1 regresa al inicio de la app", () => {
    expect(realBackStep(1, null)).toBeNull();
  });
  it("cerrar la hoja (paso 3) vuelve a la red", () => {
    expect(realBackStep(3, "own")).toBe(4);
  });
  it("desde la red: demo → paso 1, red propia → paso 2", () => {
    expect(realBackStep(4, "demo")).toBe(1);
    expect(realBackStep(4, "own")).toBe(2);
  });
  it("la cadena regresa a la pantalla desde la que se abrió", () => {
    expect(realBackStep(6, "own", 4)).toBe(4);
    expect(realBackStep(6, "own", 5)).toBe(5);
    expect(realBackStep(6, "own")).toBe(5);
  });
  it("la transición al espejo regresa a la revelación aunque se haya visto la cadena", () => {
    expect(realBackStep(7, "own")).toBe(5);
  });
  it("los demás pasos retroceden uno", () => {
    expect(realBackStep(2, "own")).toBe(1);
    expect(realBackStep(5, "own")).toBe(4);
  });
});
