/**
 * Motor del RONI proyectado a 3 años. Replica la hoja
 * "RONI_Proyectado_Business_Republic CON ESTANDARES BR.xlsx".
 * Funciones puras. Los clientes NO se redondean: el redondeo es solo de pantalla.
 */
import type { BrStandards, Standard } from "../data/br-standards";

export interface ProjectedInputs {
  /** ticket por proyecto (MXN por cliente) */
  ticket: number;
  /** fee mensual recurrente (MXN al mes) */
  monthlyFee: number;
  /** duración del contrato recurrente (meses) */
  contractMonths: number;
  /** fracción (0–1) de clientes que contratan recurrente */
  recurringShare: number;
  /** meses hasta el primer cierre */
  salesCycleMonths: number;
  /** fracción de contactos de evento que aceptan reunión 1:1 */
  meetingAcceptRate: number;
  /** fracción de reuniones que cierran */
  closeRate: number;
  /** vacío o 0 → se usa el promedio BR */
  eventsPerMonth?: number;
  contactsPerEvent?: number;
  platformMeetingsPerMonth?: number;
  /** membresía anual (MXN) */
  membership: number;
  /** gasto mensual en desayunos, cenas y sesiones (MXN) */
  monthlyEventsSpend: number;
  referralsPerClient: number;
  referralCloseRate: number;
  /** factor sobre la tasa de cierre */
  conservativeFactor: number;
  optimisticFactor: number;
}

export type Reading = "within" | "below" | "above" | "pending";

export interface ExposureValue {
  entered: number | undefined;
  used: number;
  reading: Reading;
}

export interface YearProjection {
  investment: number;
  directClients: number;
  referralClients: number;
  totalClients: number;
  business: number;
  cumulativeBusiness: number;
  cumulativeRoni: number;
}

export interface Scenario {
  name: "conservative" | "base" | "optimistic";
  factor: number;
  business: number;
  roni: number;
}

export interface Projection {
  exposure: {
    eventsPerMonth: ExposureValue;
    contactsPerEvent: ExposureValue;
    platformMeetingsPerMonth: ExposureValue;
  };
  model: {
    valuePerClient: number;
    newContactsPerYear: number;
    meetingsFromEvents: number;
    platformMeetingsPerYear: number;
    meetingsPerYear: number;
    directClientsPerYear: number;
    directClientsPerMonth: number;
    referralFactor: number;
    annualInvestment: number;
    year1Factor: number;
  };
  years: [YearProjection, YearProjection, YearProjection];
  totals: { investment: number; clients: number; directClients: number; referralClients: number; business: number };
  results: {
    roni: number;
    referralShare: number;
    costPerMeeting: number;
    clientsToBreakEven: number;
    /** 0 si no hay equilibrio calculable */
    breakEvenMonth: number;
  };
  scenarios: [Scenario, Scenario, Scenario];
  mirror: {
    costPerMonth: number;
    costPerDay: number;
    lostBusiness: number;
    saved: number;
    ratio: number;
  };
}

const div = (a: number, b: number): number => (b === 0 || !Number.isFinite(a / b) ? 0 : a / b);

/** Lectura frente al rango BR. Sin mínimo o máximo → "pending". */
export const rangeReading = (value: number, standard: Standard): Reading => {
  const { min, max } = standard;
  if (min === null || max === null) return "pending";
  if (value < min) return "below";
  if (value > max) return "above";
  return "within";
};

const resolve = (entered: number | undefined, standard: Standard): ExposureValue => {
  const used = !entered ? (standard.average ?? 0) : entered;
  return { entered, used, reading: rangeReading(used, standard) };
};

/** Valor promedio por cliente: proyecto y recurrente ponderados por la mezcla de clientes. */
export const valuePerClient = (input: Pick<ProjectedInputs, "ticket" | "monthlyFee" | "contractMonths" | "recurringShare">): number =>
  (1 - input.recurringShare) * input.ticket + input.recurringShare * input.monthlyFee * input.contractMonths;

export const computeProjection = (input: ProjectedInputs, standards: BrStandards): Projection => {
  const exposure = {
    eventsPerMonth: resolve(input.eventsPerMonth, standards.eventsPerMonth),
    contactsPerEvent: resolve(input.contactsPerEvent, standards.contactsPerEvent),
    platformMeetingsPerMonth: resolve(input.platformMeetingsPerMonth, standards.platformMeetingsPerMonth),
  };

  const value = valuePerClient(input);
  const newContactsPerYear = exposure.eventsPerMonth.used * exposure.contactsPerEvent.used * 12;
  const meetingsFromEvents = newContactsPerYear * input.meetingAcceptRate;
  const platformMeetingsPerYear = exposure.platformMeetingsPerMonth.used * 12;
  const meetingsPerYear = meetingsFromEvents + platformMeetingsPerYear;
  const directClientsPerYear = meetingsPerYear * input.closeRate;
  const directClientsPerMonth = directClientsPerYear / 12;
  const referralFactor = input.referralsPerClient * input.referralCloseRate;
  const annualInvestment = input.membership + input.monthlyEventsSpend * 12;
  const year1Factor = Math.max(0, (12 - input.salesCycleMonths) / 12);

  const direct = [directClientsPerYear * year1Factor, directClientsPerYear, directClientsPerYear];
  const referrals: number[] = [0];
  const years: YearProjection[] = [];
  let cumulativeBusiness = 0;
  for (let i = 0; i < 3; i++) {
    if (i > 0) referrals.push(years[i - 1].totalClients * referralFactor);
    const totalClients = direct[i] + referrals[i];
    const business = totalClients * value;
    cumulativeBusiness += business;
    years.push({
      investment: annualInvestment,
      directClients: direct[i],
      referralClients: referrals[i],
      totalClients,
      business,
      cumulativeBusiness,
      cumulativeRoni: div(cumulativeBusiness, annualInvestment * (i + 1)),
    });
  }

  const totals = {
    investment: annualInvestment * 3,
    clients: years.reduce((s, y) => s + y.totalClients, 0),
    directClients: years.reduce((s, y) => s + y.directClients, 0),
    referralClients: years.reduce((s, y) => s + y.referralClients, 0),
    business: cumulativeBusiness,
  };

  const clientsToBreakEven = div(annualInvestment, value);
  const monthsToBreakEven = div(clientsToBreakEven, directClientsPerMonth);
  // ROUNDUP de la hoja; el epsilon evita que 4.0000000001 salte al mes 5.
  const breakEvenMonth =
    directClientsPerMonth > 0 && value > 0
      ? Math.ceil(input.salesCycleMonths + monthsToBreakEven - 1e-9)
      : 0;

  const scenario = (name: Scenario["name"], factor: number): Scenario => {
    const business = totals.business * factor;
    return { name, factor, business, roni: div(business, totals.investment) };
  };

  const costPerMonth =
    directClientsPerMonth * value * (1 + referralFactor + referralFactor ** 2);

  return {
    exposure,
    model: {
      valuePerClient: value, newContactsPerYear, meetingsFromEvents, platformMeetingsPerYear,
      meetingsPerYear, directClientsPerYear, directClientsPerMonth, referralFactor,
      annualInvestment, year1Factor,
    },
    years: years as Projection["years"],
    totals,
    results: {
      roni: div(totals.business, totals.investment),
      referralShare: div(totals.referralClients, totals.clients),
      costPerMeeting: div(annualInvestment, meetingsPerYear),
      clientsToBreakEven,
      breakEvenMonth,
    },
    scenarios: [
      scenario("conservative", input.conservativeFactor),
      scenario("base", 1),
      scenario("optimistic", input.optimisticFactor),
    ],
    mirror: {
      costPerMonth,
      costPerDay: costPerMonth / 30,
      lostBusiness: totals.business,
      saved: totals.investment,
      ratio: div(totals.business, totals.investment),
    },
  };
};

/** Escenario: la hoja multiplica la tasa de cierre; directos y referidos escalan juntos. */
export const scenarioProjection = (input: ProjectedInputs, standards: BrStandards, factor: number): Projection =>
  computeProjection({ ...input, closeRate: input.closeRate * factor }, standards);
