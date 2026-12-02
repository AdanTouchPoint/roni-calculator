import { annualInvestment, periodInvestment, type Contact, type Since } from "../engine/real";

/** Caso compuesto para la demo (cifras en MXN). Datos de ejemplo, no reales. */
export const CASE_ASSUMPTIONS = {
  membership: 40_000,
  monthlyEvents: 2_000,
  years: 4,
  startYear: 2022,
  projectFee: 100_000,
  recurringFee: 60_000,
} as const;

const annual = annualInvestment(CASE_ASSUMPTIONS.membership, CASE_ASSUMPTIONS.monthlyEvents);

export const CASE_INVESTMENT = {
  annual,
  period: periodInvestment(annual, CASE_ASSUMPTIONS.years),
} as const;

const project = (id: string, name: string, introducedBy: string, since: Since): Contact => ({
  id, name, introducedBy, since, kind: "project", amount: CASE_ASSUMPTIONS.projectFee,
});
const recurring = (id: string, name: string, introducedBy: string, months: number, since: Since): Contact => ({
  id, name, introducedBy, since, kind: "recurring", amount: CASE_ASSUMPTIONS.recurringFee, months,
});
const alliance = (id: string, name: string, introducedBy: string, since: Since): Contact => ({
  id, name, introducedBy, since, kind: "alliance", amount: 0,
});
const at = (month: number, year: number): Since => ({ month, year });

export const CASE_CONTACTS: readonly Contact[] = [
  alliance("ana", "Ana R.", "me", at(4, 2022)),
  project("jorge", "Jorge P.", "me", at(5, 2022)),
  recurring("mara", "Mara L.", "me", 12, at(6, 2022)),
  alliance("pepe", "Pepe G.", "me", at(8, 2022)),
  project("luis", "Luis M.", "ana", at(7, 2022)),
  recurring("sofia", "Sofía T.", "ana", 48, at(9, 2022)),
  project("rocio", "Rocío V.", "jorge", at(10, 2022)),
  recurring("ivan", "Iván S.", "mara", 24, at(1, 2023)),
  project("elsa", "Elsa N.", "pepe", at(11, 2022)),
  recurring("dario", "Dario K.", "sofia", 24, at(6, 2023)),
  project("bea", "Bea C.", "elsa", at(3, 2023)),
];
