/**
 * Estándares de Business Republic (hoja "Estándares BR").
 * BR define promedio y rango; mientras estén en null la lectura es "pendiente"
 * y, si el prospecto no captura un valor, el modelo usa el promedio (o 0 si falta).
 */
export interface Standard {
  average: number | null;
  min: number | null;
  max: number | null;
}

export interface BrStandards {
  /** asistencias a eventos, eventos al mes */
  eventsPerMonth: Standard;
  /** contactos por reunión presencial, contactos por evento */
  contactsPerEvent: Standard;
  /** juntas solicitadas en la plataforma, juntas al mes */
  platformMeetingsPerMonth: Standard;
}

const PENDING: Standard = { average: null, min: null, max: null };

export const BR_STANDARDS: BrStandards = {
  eventsPerMonth: PENDING,
  contactsPerEvent: PENDING,
  platformMeetingsPerMonth: PENDING,
};
