/**
 * Datos de Business Republic que la app necesita.
 * Si alguno queda vacío, la acción correspondiente se muestra deshabilitada.
 */
export const BR_CONFIG = {
  /** enlace para agendar la llamada de seguimiento con Business Republic (calendario, formulario o WhatsApp) */
  followUpCallUrl: "https://go.tpm.marketing/br-llamada-pablo",
  /** aviso de privacidad / términos completos de BR; si está vacío, el aviso corto no muestra enlace */
  privacyUrl: "",
} as const;
