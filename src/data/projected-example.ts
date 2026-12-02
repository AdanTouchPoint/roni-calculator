import type { ProjectedInputs } from "../engine/projected";

/** Ejemplo de prospecto (lámina 14 / hoja "Supuestos"). Valores por validar con Business Republic. */
export const EXAMPLE_PROSPECT: ProjectedInputs = {
  ticket: 100_000,
  monthlyFee: 60_000,
  contractMonths: 12,
  recurringShare: 0.25,
  salesCycleMonths: 3,
  meetingAcceptRate: 0.2,
  closeRate: 0.1,
  eventsPerMonth: 2,
  contactsPerEvent: 8,
  platformMeetingsPerMonth: 2,
  membership: 40_000,
  monthlyEventsSpend: 2_000,
  referralsPerClient: 1,
  referralCloseRate: 0.4,
  conservativeFactor: 0.5,
  optimisticFactor: 1.5,
};
