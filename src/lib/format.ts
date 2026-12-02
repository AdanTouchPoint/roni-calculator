const mxn = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});

/** $124,000 */
export const formatMXN = (value: number): string => mxn.format(Math.round(value));

/** Convierte lo que escribió el usuario ("$150,000") en un entero; sin dígitos → 0. */
export const parseDigits = (text: string): number => {
  const digits = text.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
};

/** Número del RONI sin la "x": 14.07 → "14", 1.43 → "1.4", 0 → "0". */
export const roniNumber = (value: number): string => {
  if (value <= 0) return "0";
  return value < 2 ? String(Math.round(value * 10) / 10) : String(Math.round(value));
};

/** 14.07 → "14x" */
export const formatRoni = (value: number): string => `${roniNumber(value)}x`;

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/** { month: 4, year: 2022 } → "abr 2022" */
export const formatSince = (since: { month: number; year: number }): string =>
  `${MONTHS[since.month - 1] ?? "?"} ${since.year}`;

export const MONTH_NAMES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
] as const;
