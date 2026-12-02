import { layoutNetwork, VIEW } from "../flows/real/layout";
import { layoutProjectedNetwork } from "../flows/projected/layout";
import { cardFileName, type CardModel } from "./card";
import { shareSupport } from "./support";

export const CARD_SIZE = { width: 1080, height: 1350 } as const;

type Tokens = Record<
  "from" | "to" | "text" | "muted" | "accent" | "panel" | "net1" | "net2" | "net3" | "line" | "sans" | "mono",
  string
>;

/** Lee la paleta desde las variables CSS, para que la imagen exportada siga la marca vigente. */
const readTokens = (): Tokens => {
  const css = getComputedStyle(document.documentElement);
  const get = (name: string) => css.getPropertyValue(name).trim();
  return {
    from: get("--color-card-from"), to: get("--color-card-to"), text: get("--color-card-text"),
    muted: get("--color-card-muted"), accent: get("--color-card-accent"), panel: get("--color-card-panel"),
    net1: get("--color-card-net-1"), net2: get("--color-card-net-2"), net3: get("--color-card-net-3"),
    line: get("--color-card-net-line"), sans: get("--font-sans"), mono: get("--font-mono"),
  };
};

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    img.src = src;
  });

const wrap = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] => {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const test = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(test).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
};

/** Dibuja la tarjeta «Mi RONI» en un canvas. Se dibuja a mano (sin capturar el DOM) para que salga igual en Safari de iPhone. */
export async function renderCard(card: CardModel): Promise<Blob> {
  const t = readTokens();
  const { width: W, height: H } = CARD_SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Este navegador no puede generar la imagen.");

  // Las fuentes de la marca deben estar listas antes de dibujar.
  await Promise.all([
    document.fonts?.load(`800 120px ${t.sans}`),
    document.fonts?.load(`400 40px ${t.sans}`),
    document.fonts?.load(`500 28px ${t.mono}`),
  ]).catch(() => undefined);
  const isotype = await loadImage("/brand/favicon-br-blanco-verde.png").catch(() => null);

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, t.from);
  bg.addColorStop(1, t.to);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const pad = 90;
  ctx.textBaseline = "alphabetic";

  // El título puede ser largo: se parte en líneas para no chocar con el isotipo.
  ctx.fillStyle = t.muted;
  ctx.font = `500 34px ${t.mono}`;
  const eyebrowLines = wrap(ctx, card.eyebrow, W - pad * 2 - 230);
  eyebrowLines.forEach((line, i) => ctx.fillText(line, pad, 150 + i * 44));
  if (card.example) {
    ctx.font = `500 28px ${t.mono}`;
    ctx.fillText(card.exampleLabel, pad, 150 + eyebrowLines.length * 44 + 4);
  }
  if (isotype) {
    const w = 170;
    ctx.drawImage(isotype, W - pad - w, 96, w, (w * isotype.height) / isotype.width);
  }

  // El número va en amarillo, igual que en la vista previa de la tarjeta
  ctx.fillStyle = t.accent;
  ctx.font = `800 360px ${t.sans}`;
  ctx.fillText(card.roniText, pad - 10, 620);

  ctx.fillStyle = t.text;
  ctx.font = `400 50px ${t.sans}`;
  wrap(ctx, card.summary, W - pad * 2).forEach((line, i) => ctx.fillText(line, pad, 740 + i * 68));

  // Miniatura de la red
  const box = { x: pad, y: 880, w: W - pad * 2, h: 420 };
  // recuadro oscuro: la red se lee igual en cualquier punto del degradado
  ctx.fillStyle = t.panel;
  ctx.beginPath();
  ctx.roundRect(box.x - 20, box.y - 10, box.w + 40, box.h + 20, 36);
  ctx.fill();
  const dot = (x: number, y: number, r: number, color: string, s: number, ox: number, oy: number) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(ox + x * s, oy + y * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  };
  const layout = card.projectedCounts
    ? layoutProjectedNetwork(card.projectedCounts)
    : layoutNetwork(card.contacts);
  const s = Math.min(box.w / VIEW.width, box.h / VIEW.height);
  const ox = box.x + (box.w - VIEW.width * s) / 2;
  const oy = box.y + (box.h - VIEW.height * s) / 2;

  ctx.strokeStyle = t.line;
  ctx.lineWidth = 3;
  for (const e of layout.edges) {
    ctx.beginPath();
    ctx.moveTo(ox + e.x1 * s, oy + e.y1 * s);
    ctx.lineTo(ox + e.x2 * s, oy + e.y2 * s);
    ctx.stroke();
  }
  dot(layout.center.x, layout.center.y, layout.centerR, t.accent, s, ox, oy);
  const palette = [t.net1, t.net2, t.net3];
  for (const n of layout.nodes) {
    const level = "year" in n ? n.year : n.grade;
    dot(n.x, n.y, n.r, palette[Math.min(level, 3) - 1], s, ox, oy);
  }

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No se pudo crear la imagen."))), "image/png"),
  );
}

export type DownloadReason = "insecure" | "unsupported" | "failed";
export type ShareOutcome =
  | { result: "shared" }
  | { result: "cancelled" }
  | { result: "downloaded"; reason: DownloadReason };

const download = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
};

/** Abre la hoja de compartir del sistema con la imagen; si no se puede, la descarga y dice por qué. */
export async function shareOrDownload(blob: Blob, card: CardModel): Promise<ShareOutcome> {
  const name = cardFileName(card);
  const file = new File([blob], name, { type: "image/png" });
  const support = shareSupport(navigator, window.isSecureContext, file);

  if (support === "ok") {
    try {
      await navigator.share({ files: [file], title: card.shareTitle, text: card.summary });
      return { result: "shared" };
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return { result: "cancelled" };
      download(blob, name);
      return { result: "downloaded", reason: "failed" };
    }
  }

  download(blob, name);
  return { result: "downloaded", reason: support };
}
