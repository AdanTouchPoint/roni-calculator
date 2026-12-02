/**
 * Recuerda, solo en este dispositivo, que el aviso de privacidad ya se aceptó, para no mostrarlo en cada recarga.
 *
 * Se usa localStorage y no una cookie a propósito: una cookie viaja al servidor en cada petición, y el aviso
 * dice que nada se envía a ningún servidor. Aquí solo se guarda la hora de aceptación: ningún dato capturado.
 */
export const LEGAL_STORAGE_KEY = "roni.legal.acceptedAt";
export const LEGAL_TTL_MS = 24 * 60 * 60 * 1000;
/** tolerancia por relojes ligeramente desfasados */
const CLOCK_SKEW_MS = 60 * 1000;

/** localStorage puede no existir o lanzar error (modo privado, almacenamiento bloqueado): en ese caso se pide siempre. */
const storage = (): Storage | null => {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
};

/** ¿Hay una aceptación guardada de hace menos de 24 horas? Un valor inválido o del futuro cuenta como «no». */
export const hasValidAcceptance = (now: number = Date.now()): boolean => {
  try {
    const raw = storage()?.getItem(LEGAL_STORAGE_KEY);
    if (!raw || !/^\d{1,16}$/.test(raw)) return false;
    const acceptedAt = Number(raw);
    return acceptedAt <= now + CLOCK_SKEW_MS && now - acceptedAt < LEGAL_TTL_MS;
  } catch {
    return false;
  }
};

export const recordAcceptance = (now: number = Date.now()): void => {
  try {
    storage()?.setItem(LEGAL_STORAGE_KEY, String(now));
  } catch {
    // sin almacenamiento disponible: el aviso volverá a pedirse en la próxima visita
  }
};

export const clearAcceptance = (): void => {
  try {
    storage()?.removeItem(LEGAL_STORAGE_KEY);
  } catch {
    // nada que borrar
  }
};
