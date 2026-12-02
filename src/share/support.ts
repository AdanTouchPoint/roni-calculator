export type ShareSupport = "ok" | "insecure" | "unsupported";

/**
 * ¿Se puede abrir el menú de compartir del sistema con un archivo?
 * Solo existe en páginas seguras (HTTPS o localhost): por la IP de la red local con http no hay menú.
 */
export const shareSupport = (nav: Navigator, secureContext: boolean, file: File): ShareSupport => {
  if (!secureContext) return "insecure";
  if (typeof nav.share !== "function" || typeof nav.canShare !== "function") return "unsupported";
  return nav.canShare({ files: [file] }) ? "ok" : "unsupported";
};
