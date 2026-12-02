import { BR_STANDARDS, type BrStandards } from "../data/br-standards";
import { EXAMPLE_PROSPECT } from "../data/projected-example";
import { computeProjection, rangeReading, scenarioProjection, valuePerClient, type ProjectedInputs } from "./projected";

/** Valores de la hoja de cálculo original (membresía $100,000): referencia fija para validar las fórmulas. */
const HOJA: ProjectedInputs = { ...EXAMPLE_PROSPECT, membership: 100_000 };
const base = computeProjection(HOJA, BR_STANDARDS);

describe("modelo base (hoja Modelo)", () => {
  it("valor promedio por cliente = $255,000", () => {
    expect(base.model.valuePerClient).toBe(255_000);
  });
  it("192 contactos nuevos al año", () => {
    expect(base.model.newContactsPerYear).toBe(192);
  });
  it("reuniones: 38.4 de eventos + 24 de plataforma = 62.4", () => {
    expect(base.model.meetingsFromEvents).toBeCloseTo(38.4, 10);
    expect(base.model.platformMeetingsPerYear).toBe(24);
    expect(base.model.meetingsPerYear).toBeCloseTo(62.4, 10);
  });
  it("clientes directos 6.24 al año y 0.52 al mes", () => {
    expect(base.model.directClientsPerYear).toBeCloseTo(6.24, 10);
    expect(base.model.directClientsPerMonth).toBeCloseTo(0.52, 10);
  });
  it("factor de referidos r = 0.4", () => {
    expect(base.model.referralFactor).toBeCloseTo(0.4, 10);
  });
  it("inversión anual = $124,000 y factor del año 1 = 0.75", () => {
    expect(base.model.annualInvestment).toBe(124_000);
    expect(base.model.year1Factor).toBe(0.75);
  });
});

describe("proyección a 3 años (hoja Proyección)", () => {
  it("clientes directos 4.68 / 6.24 / 6.24", () => {
    expect(base.years.map((y) => y.directClients)).toEqual([
      expect.closeTo(4.68, 10), expect.closeTo(6.24, 10), expect.closeTo(6.24, 10),
    ]);
  });
  it("clientes por referidos 0 / 1.872 / 3.2448", () => {
    expect(base.years.map((y) => y.referralClients)).toEqual([
      0, expect.closeTo(1.872, 10), expect.closeTo(3.2448, 10),
    ]);
  });
  it("clientes totales 4.68 / 8.112 / 9.4848 (total 22.2768)", () => {
    expect(base.years.map((y) => y.totalClients)).toEqual([
      expect.closeTo(4.68, 10), expect.closeTo(8.112, 10), expect.closeTo(9.4848, 10),
    ]);
    expect(base.totals.clients).toBeCloseTo(22.2768, 10);
  });
  it("negocio por año 1,193,400 / 2,068,560 / 2,418,624; total 5,680,584", () => {
    expect(base.years.map((y) => y.business)).toEqual([
      expect.closeTo(1_193_400, 4), expect.closeTo(2_068_560, 4), expect.closeTo(2_418_624, 4),
    ]);
    expect(base.totals.business).toBeCloseTo(5_680_584, 4);
  });
  it("inversión por año 124,000; total 372,000", () => {
    expect(base.years.map((y) => y.investment)).toEqual([124_000, 124_000, 124_000]);
    expect(base.totals.investment).toBe(372_000);
  });
  it("RONI acumulado 9.62x / 13.15x / 15.27x", () => {
    expect(base.years[0].cumulativeRoni).toBeCloseTo(9.6241935, 5);
    expect(base.years[1].cumulativeRoni).toBeCloseTo(13.153064, 5);
    expect(base.years[2].cumulativeRoni).toBeCloseTo(15.270387, 5);
  });
});

describe("resultados (hoja Resultados)", () => {
  it("RONI proyectado 15x sobre $5,680,584", () => {
    expect(Math.round(base.results.roni)).toBe(15);
    expect(base.totals.business).toBeCloseTo(5_680_584, 4);
  });
  it("22.9 % de los clientes llegan por referidos", () => {
    expect(base.results.referralShare).toBeCloseTo(0.2296918767507, 10);
  });
  it("costo por reunión con decisor ≈ $1,987", () => {
    expect(Math.round(base.results.costPerMeeting)).toBe(1_987);
  });
  it("clientes para recuperar la inversión anual = 0.486", () => {
    expect(base.results.clientsToBreakEven).toBeCloseTo(0.486274509803922, 10);
  });
  it("punto de equilibrio en el mes 4", () => {
    expect(base.results.breakEvenMonth).toBe(4);
  });
  it("escenarios: 2,840,292 (8x) / 5,680,584 (15x) / 8,520,876 (23x)", () => {
    const [cons, mid, opt] = base.scenarios;
    expect(cons.business).toBeCloseTo(2_840_292, 4);
    expect(mid.business).toBeCloseTo(5_680_584, 4);
    expect(opt.business).toBeCloseTo(8_520_876, 4);
    expect([cons, mid, opt].map((s) => Math.round(s.roni))).toEqual([8, 15, 23]);
  });
});

describe("RONI espejo proyectado (hoja Espejo)", () => {
  it("costo de esperar: $206,856 al mes y $6,895 al día", () => {
    expect(base.mirror.costPerMonth).toBeCloseTo(206_856, 4);
    expect(Math.round(base.mirror.costPerDay)).toBe(6_895);
  });
  it("sin entrar: $5,680,584 no existirían vs $372,000 ahorrados = 15x", () => {
    expect(base.mirror.lostBusiness).toBeCloseTo(5_680_584, 4);
    expect(base.mirror.saved).toBe(372_000);
    expect(Math.round(base.mirror.ratio)).toBe(15);
  });
});

describe("estándares BR", () => {
  const standards: BrStandards = {
    eventsPerMonth: { average: 4, min: 2, max: 6 },
    contactsPerEvent: { average: 10, min: 5, max: 15 },
    platformMeetingsPerMonth: { average: 3, min: 1, max: 5 },
  };
  const blank: ProjectedInputs = {
    ...HOJA, eventsPerMonth: undefined, contactsPerEvent: 0, platformMeetingsPerMonth: undefined,
  };

  it("si el prospecto no captura (vacío o 0), usa el promedio BR", () => {
    const r = computeProjection(blank, standards);
    expect(r.exposure.eventsPerMonth.used).toBe(4);
    expect(r.exposure.contactsPerEvent.used).toBe(10);
    expect(r.exposure.platformMeetingsPerMonth.used).toBe(3);
    expect(r.model.newContactsPerYear).toBe(4 * 10 * 12);
  });
  it("si el prospecto captura, usa su valor", () => {
    const r = computeProjection(HOJA, standards);
    expect(r.exposure.eventsPerMonth.used).toBe(2);
  });
  it("lectura: dentro, debajo, arriba y pendiente", () => {
    const r = computeProjection(HOJA, standards);
    expect(r.exposure.eventsPerMonth.reading).toBe("within"); // 2 en [2,6]
    expect(r.exposure.contactsPerEvent.reading).toBe("within"); // 8 en [5,15]
    expect(r.exposure.platformMeetingsPerMonth.reading).toBe("within"); // 2 en [1,5]
    const strict = computeProjection(HOJA, {
      ...standards, eventsPerMonth: { average: 4, min: 3, max: 6 },
    });
    expect(strict.exposure.eventsPerMonth.reading).toBe("below"); // 2 < 3
  });
  it("rangeReading cubre todos los casos", () => {
    expect(rangeReading(3, { average: 4, min: 2, max: 6 })).toBe("within");
    expect(rangeReading(1, { average: 4, min: 2, max: 6 })).toBe("below");
    expect(rangeReading(9, { average: 4, min: 2, max: 6 })).toBe("above");
    expect(rangeReading(3, { average: null, min: null, max: null })).toBe("pending");
    expect(rangeReading(3, { average: 4, min: 2, max: null })).toBe("pending");
  });
  it("sin estándares y sin captura usa 0 y no truena", () => {
    const r = computeProjection(blank, BR_STANDARDS);
    expect(r.model.newContactsPerYear).toBe(0);
    expect(r.totals.business).toBe(0);
    expect(r.results.roni).toBe(0);
    expect(r.results.breakEvenMonth).toBe(0);
  });
});

describe("casos borde", () => {
  it("ciclo de venta ≥ 12 meses: el año 1 no cierra clientes", () => {
    const r = computeProjection({ ...HOJA, salesCycleMonths: 12 }, BR_STANDARDS);
    expect(r.model.year1Factor).toBe(0);
    expect(r.years[0].directClients).toBe(0);
    const r2 = computeProjection({ ...HOJA, salesCycleMonths: 18 }, BR_STANDARDS);
    expect(r2.model.year1Factor).toBe(0);
  });
  it("0 % recurrentes: el valor por cliente es el ticket", () => {
    const r = computeProjection({ ...HOJA, recurringShare: 0 }, BR_STANDARDS);
    expect(r.model.valuePerClient).toBe(100_000);
  });
  it("cierre 0 %: sin clientes, RONI 0 y sin equilibrio", () => {
    const r = computeProjection({ ...HOJA, closeRate: 0 }, BR_STANDARDS);
    expect(r.totals.business).toBe(0);
    expect(r.results.breakEvenMonth).toBe(0);
    expect(r.mirror.costPerMonth).toBe(0);
  });
  it("inversión 0: el RONI no divide por cero", () => {
    const r = computeProjection({ ...HOJA, membership: 0, monthlyEventsSpend: 0 }, BR_STANDARDS);
    expect(r.results.roni).toBe(0);
    expect(r.results.costPerMeeting).toBe(0);
    expect(r.years[0].cumulativeRoni).toBe(0);
  });
  it("sin referidos: todos los clientes son directos", () => {
    const r = computeProjection({ ...HOJA, referralsPerClient: 0 }, BR_STANDARDS);
    expect(r.totals.clients).toBeCloseTo(4.68 + 6.24 + 6.24, 10);
    expect(r.results.referralShare).toBe(0);
  });
  it("un cambio de supuesto actualiza el resultado (cierre al 20 %)", () => {
    const r = computeProjection({ ...HOJA, closeRate: 0.2 }, BR_STANDARDS);
    expect(r.totals.business).toBeGreaterThan(base.totals.business);
  });
});

describe("valuePerClient", () => {
  it("mezcla 25 % recurrente: $255,000", () => {
    expect(valuePerClient(HOJA)).toBe(255_000);
  });
  it("todo proyecto = ticket; todo recurrente = fee × meses", () => {
    expect(valuePerClient({ ...HOJA, recurringShare: 0 })).toBe(100_000);
    expect(valuePerClient({ ...HOJA, recurringShare: 1 })).toBe(720_000);
  });
});

describe("scenarioProjection", () => {
  it("coincide con los escenarios de la hoja: $2,840,292 / $5,680,584 / $8,520,876", () => {
    expect(scenarioProjection(HOJA, BR_STANDARDS, 0.5).totals.business).toBeCloseTo(2_840_292, 4);
    expect(scenarioProjection(HOJA, BR_STANDARDS, 1).totals.business).toBeCloseTo(5_680_584, 4);
    expect(scenarioProjection(HOJA, BR_STANDARDS, 1.5).totals.business).toBeCloseTo(8_520_876, 4);
  });
  it("el RONI de cada escenario es el de la lista de escenarios", () => {
    const base = computeProjection(HOJA, BR_STANDARDS);
    base.scenarios.forEach((sc) => {
      expect(scenarioProjection(HOJA, BR_STANDARDS, sc.factor).results.roni).toBeCloseTo(sc.roni, 8);
    });
  });
  it("con más cierre el equilibrio llega antes o igual", () => {
    const slow = scenarioProjection(HOJA, BR_STANDARDS, 0.5).results.breakEvenMonth;
    const fast = scenarioProjection(HOJA, BR_STANDARDS, 1.5).results.breakEvenMonth;
    expect(fast).toBeLessThanOrEqual(slow);
  });
});

describe("valores de ejemplo actuales (membresía $40,000)", () => {
  const now = computeProjection(EXAMPLE_PROSPECT, BR_STANDARDS);

  it("la membresía de ejemplo es $40,000 y la inversión anual $64,000", () => {
    expect(EXAMPLE_PROSPECT.membership).toBe(40_000);
    expect(now.model.annualInvestment).toBe(64_000);
    expect(now.totals.investment).toBe(192_000);
  });
  it("el negocio no cambia con la membresía: $5,680,584; el RONI sube a 29.6x", () => {
    expect(now.totals.business).toBeCloseTo(5_680_584, 4);
    expect(now.results.roni).toBeCloseTo(29.586, 3);
    expect(Math.round(now.results.roni)).toBe(30);
  });
  it("RONI acumulado 18.6x / 25.5x / 29.6x", () => {
    expect(now.years.map((y) => y.cumulativeRoni)).toEqual([
      expect.closeTo(18.6469, 3), expect.closeTo(25.4841, 3), expect.closeTo(29.5864, 3),
    ]);
  });
  it("costo por reunión $1,026 y 0.25 clientes para cubrir la inversión; equilibrio mes 4", () => {
    expect(Math.round(now.results.costPerMeeting)).toBe(1_026);
    expect(now.results.clientsToBreakEven).toBeCloseTo(0.251, 3);
    expect(now.results.breakEvenMonth).toBe(4);
  });
  it("escenarios: 15x / 30x / 44x", () => {
    expect(now.scenarios.map((s) => Math.round(s.roni))).toEqual([15, 30, 44]);
  });
  it("el costo de esperar no depende de la membresía: $206,856 al mes", () => {
    expect(now.mirror.costPerMonth).toBeCloseTo(206_856, 4);
    expect(Math.round(now.mirror.ratio)).toBe(30);
  });
});
