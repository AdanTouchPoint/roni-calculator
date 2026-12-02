import { vi } from "vitest";
import { clearAcceptance, hasValidAcceptance, LEGAL_STORAGE_KEY, LEGAL_TTL_MS, recordAcceptance } from "./legalConsent";

const HOUR = 60 * 60 * 1000;
const NOW = Date.UTC(2026, 10, 3, 12, 0, 0);

describe("legalConsent", () => {
  it("la vigencia es de 24 horas", () => {
    expect(LEGAL_TTL_MS).toBe(24 * HOUR);
  });
  it("sin nada guardado no hay aceptación", () => {
    expect(hasValidAcceptance(NOW)).toBe(false);
  });

  describe("vigencia", () => {
    it("recién aceptado es válido", () => {
      recordAcceptance(NOW);
      expect(hasValidAcceptance(NOW)).toBe(true);
    });
    it("sigue válido a las 23 h 59 min", () => {
      recordAcceptance(NOW);
      expect(hasValidAcceptance(NOW + 24 * HOUR - 60_000)).toBe(true);
    });
    it("vence exactamente a las 24 h", () => {
      recordAcceptance(NOW);
      expect(hasValidAcceptance(NOW + 24 * HOUR)).toBe(false);
    });
    it("a las 25 h ya no es válido", () => {
      recordAcceptance(NOW);
      expect(hasValidAcceptance(NOW + 25 * HOUR)).toBe(false);
    });
  });

  describe("valores inválidos cuentan como «no aceptado»", () => {
    it.each(["", "abc", "-5", "1e12", "12.5", "null", '{"a":1}', "99999999999999999999"])("«%s»", (raw) => {
      localStorage.setItem(LEGAL_STORAGE_KEY, raw);
      expect(hasValidAcceptance(NOW)).toBe(false);
    });
    it("una fecha en el futuro (más allá del desfase de reloj) no vale", () => {
      localStorage.setItem(LEGAL_STORAGE_KEY, String(NOW + 2 * HOUR));
      expect(hasValidAcceptance(NOW)).toBe(false);
    });
    it("un desfase pequeño de reloj (30 s) se tolera", () => {
      localStorage.setItem(LEGAL_STORAGE_KEY, String(NOW + 30_000));
      expect(hasValidAcceptance(NOW)).toBe(true);
    });
  });

  describe("privacidad: solo se guarda la hora", () => {
    it("escribe una sola clave con un número y nada más", () => {
      recordAcceptance(NOW);
      expect(localStorage.length).toBe(1);
      expect(localStorage.getItem(LEGAL_STORAGE_KEY)).toBe(String(NOW));
    });
    it("no usa cookies ni sessionStorage", () => {
      recordAcceptance(NOW);
      expect(document.cookie).toBe("");
      expect(sessionStorage.length).toBe(0);
    });
    it("clearAcceptance lo borra", () => {
      recordAcceptance(NOW);
      clearAcceptance();
      expect(hasValidAcceptance(NOW)).toBe(false);
      expect(localStorage.length).toBe(0);
    });
  });

  describe("almacenamiento no disponible (modo privado, bloqueado)", () => {
    it("si leer falla, simplemente no hay aceptación", () => {
      const spy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("bloqueado"); });
      expect(hasValidAcceptance(NOW)).toBe(false);
      spy.mockRestore();
    });
    it("si escribir falla, no truena", () => {
      const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("cuota"); });
      expect(() => recordAcceptance(NOW)).not.toThrow();
      spy.mockRestore();
    });
    it("si borrar falla, no truena", () => {
      const spy = vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => { throw new Error("bloqueado"); });
      expect(() => clearAcceptance()).not.toThrow();
      spy.mockRestore();
    });
  });
});
