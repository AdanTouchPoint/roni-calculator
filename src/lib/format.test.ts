import { formatMXN, formatRoni, formatSince, parseDigits, roniNumber } from "./format";

describe("formatMXN", () => {
  it("formatea pesos sin decimales", () => {
    expect(formatMXN(124_000)).toBe("$124,000");
    expect(formatMXN(6_980_000)).toBe("$6,980,000");
    expect(formatMXN(0)).toBe("$0");
  });
  it("negativos con signo menos", () => {
    expect(formatMXN(-4_420_000)).toMatch(/^[-−]\$4,420,000$/);
  });
  it("redondea fracciones", () => {
    expect(formatMXN(1_987.179)).toBe("$1,987");
  });
});

describe("parseDigits", () => {
  it("extrae solo dígitos", () => {
    expect(parseDigits("$150,000")).toBe(150_000);
    expect(parseDigits("abc")).toBe(0);
    expect(parseDigits("")).toBe(0);
  });
});

describe("formatRoni", () => {
  it("redondea a entero desde 2x, como en la presentación", () => {
    expect(formatRoni(14.07)).toBe("14x");
    expect(formatRoni(15.27)).toBe("15x");
    expect(formatRoni(9.62)).toBe("10x");
    expect(formatRoni(7.63)).toBe("8x");
  });
  it("debajo de 2x conserva un decimal", () => {
    expect(formatRoni(1.43)).toBe("1.4x");
    expect(formatRoni(0.4)).toBe("0.4x");
  });
  it("cero y negativos muestran 0x", () => {
    expect(formatRoni(0)).toBe("0x");
    expect(formatRoni(-3)).toBe("0x");
    expect(roniNumber(14.07)).toBe("14");
  });
});

describe("formatSince", () => {
  it("abreviatura de mes y año", () => {
    expect(formatSince({ month: 4, year: 2022 })).toBe("abr 2022");
    expect(formatSince({ month: 1, year: 2023 })).toBe("ene 2023");
    expect(formatSince({ month: 12, year: 2024 })).toBe("dic 2024");
  });
});
