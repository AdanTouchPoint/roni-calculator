import { CASE_ASSUMPTIONS } from "../../data/case";
import { periodYears } from "../../engine/real";
import type { RealState } from "../../state/real";

/** Años del periodo: la demo usa los 4 del caso; una red propia cuenta del año de ingreso al actual. */
export const realYears = (real: RealState, currentYear = new Date().getFullYear()): number =>
  real.mode === "demo" ? CASE_ASSUMPTIONS.years : periodYears(real.startYear, currentYear);
