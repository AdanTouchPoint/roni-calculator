import { useEffect, useState } from "react";
import type { CardModel } from "./card";
import { renderCard, shareOrDownload, type DownloadReason } from "./exportImage";

const DOWNLOAD_MESSAGE: Record<DownloadReason, string> = {
  insecure:
    "Descargamos la imagen. El menú de compartir solo se abre en páginas seguras (HTTPS); desde tus descargas puedes enviarla.",
  unsupported:
    "Descargamos la imagen. Este navegador no abre el menú de compartir desde la página; desde tus descargas puedes enviarla.",
  failed:
    "No pudimos abrir el menú de compartir. Descargamos la imagen; desde tus descargas puedes enviarla.",
};

type Rendered = { card: CardModel; outcome: { blob: Blob } | { error: string } };

export type ShareStatus = "preparing" | "ready" | "error";

/**
 * Prepara la imagen de la tarjeta al montar (en iPhone, compartir solo funciona si el botón ya la tiene lista)
 * y expone la acción de compartir con el mensaje resultante.
 */
export function useShareCard(card: CardModel) {
  const [rendered, setRendered] = useState<Rendered | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    renderCard(card).then(
      (blob) => { if (!cancelled) setRendered({ card, outcome: { blob } }); },
      (error: Error) => { if (!cancelled) setRendered({ card, outcome: { error: error.message } }); },
    );
    return () => { cancelled = true; };
  }, [card]);

  const current = rendered && rendered.card === card ? rendered.outcome : null;
  const status: ShareStatus = !current ? "preparing" : "blob" in current ? "ready" : "error";
  const error = current && "error" in current ? current.error : "";

  const share = async () => {
    if (!current || !("blob" in current)) return;
    const outcome = await shareOrDownload(current.blob, card);
    setMessage(
      outcome.result === "shared" ? "Tarjeta compartida."
      : outcome.result === "downloaded" ? DOWNLOAD_MESSAGE[outcome.reason]
      : "",
    );
  };

  return { status, error, message, share };
}
