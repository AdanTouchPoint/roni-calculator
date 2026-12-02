// Genera los íconos cuadrados (favicon, PWA, iPhone) desde los logos oficiales de public/brand.
// Uso: npm run icons   (requiere Chromium de Playwright, que ya usan las pruebas E2E)
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";

const tokens = readFileSync("src/brand/tokens.css", "utf8");
const deepBlue = tokens.match(/--br-deep-blue:\s*(#[0-9a-fA-F]{6})/)?.[1];
if (!deepBlue) throw new Error("No encontré --br-deep-blue en src/brand/tokens.css");

const mark = (name) => `data:image/png;base64,${readFileSync(`public/brand/${name}.png`).toString("base64")}`;
const ICONS = [
  // [archivo, tamaño, logo, fondo, ancho del logo respecto al lienzo]
  ["favicon-light", 64, "favicon-br-deep-blue", null, 0.94],
  ["favicon-dark", 64, "favicon-br-blanco-verde", null, 0.94],
  ["apple-touch-icon", 180, "favicon-br-blanco-verde", deepBlue, 0.72],
  ["icon-192", 192, "favicon-br-blanco-verde", deepBlue, 0.72],
  ["icon-512", 512, "favicon-br-blanco-verde", deepBlue, 0.72],
  // «maskable»: el sistema recorta hasta un 20 % por lado, así que el logo queda en la zona segura
  ["icon-maskable-512", 512, "favicon-br-blanco-verde", deepBlue, 0.56],
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [file, size, logo, background, ratio] of ICONS) {
  const base64 = await page.evaluate(async ({ size, src, background, ratio }) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (background) { ctx.fillStyle = background; ctx.fillRect(0, 0, size, size); }
    const w = size * ratio;
    const h = (w * img.height) / img.width;
    ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
    return canvas.toDataURL("image/png").split(",")[1];
  }, { size, src: mark(logo), background, ratio });
  writeFileSync(`public/brand/${file}.png`, Buffer.from(base64, "base64"));
  console.log(`✓ public/brand/${file}.png (${size}×${size})`);
}
await browser.close();
