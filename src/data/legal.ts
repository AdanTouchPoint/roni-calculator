/**
 * Aviso de privacidad de la primera pantalla. Texto editable sin tocar los componentes.
 * Debe seguir siendo cierto: RONI no tiene servidor ni base de datos; todo se calcula en el dispositivo.
 */
export const LEGAL = {
  title: "Aviso de privacidad",
  paragraphs: [
    "RONI es un simulador. La información que usted captura (montos, fechas y nombres o iniciales de sus contactos) se utiliza únicamente para realizar los cálculos en el momento en que usa la aplicación.",
    "No se almacena en ninguna base de datos ni se envía a ningún servidor. Al cerrar o recargar la página, se borra.",
    "Para no mostrarle este aviso en cada visita, su dispositivo recuerda únicamente que usted lo aceptó, durante 24 horas.",
    "Solo sale de su dispositivo si usted decide compartir la tarjeta o enviar su proyección por correo.",
    "Los resultados son estimaciones informativas basadas en los datos que usted proporciona; no constituyen asesoramiento profesional ni garantía de resultados futuros.",
  ],
  /** cuántos párrafos se ven siempre; el resto queda detrás de «Ver más» */
  visibleParagraphs: 2,
  more: "Ver más",
  less: "Ver menos",
  checkbox: "He leído este aviso y acepto continuar.",
  accept: "Continuar",
  /** texto del enlace opcional al aviso completo (solo se muestra si BR_CONFIG.privacyUrl tiene valor) */
  fullNotice: "Ver aviso de privacidad completo",
} as const;
