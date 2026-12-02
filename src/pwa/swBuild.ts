import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import type { Plugin } from "vite";

const TEMPLATE = new URL("./sw.template.js", import.meta.url);

/** Archivos que se guardan para usar la app sin conexión: todo lo publicado menos el propio sw y los mapas. */
export const precacheList = (files: readonly string[]): string[] => {
  const urls = files
    .filter((f) => f !== "sw.js" && !f.endsWith(".map"))
    .map((f) => `/${f.split(/[\\/]/).join("/")}`)
    .sort();
  // "/" también se guarda: es lo que piden los navegadores al abrir la app instalada
  return ["/", ...urls];
};

/** La versión cambia solo si cambia algún archivo: así el navegador actualiza el service worker únicamente cuando hace falta. */
export const swVersion = (entries: readonly { file: string; hash: string }[]): string =>
  createHash("sha256")
    .update([...entries].sort((a, b) => a.file.localeCompare(b.file)).map((e) => `${e.file}:${e.hash}`).join("\n"))
    .digest("hex")
    .slice(0, 12);

export const buildServiceWorker = (template: string, files: readonly string[], version: string): string =>
  template.replace("__VERSION__", version).replace("__FILES__", JSON.stringify(precacheList(files), null, 2));

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

/** Plugin de Vite: al terminar el build escribe dist/sw.js con la lista real de archivos. */
export const serviceWorker = (): Plugin => {
  let outDir = "dist";
  return {
    name: "roni-service-worker",
    apply: "build",
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle() {
      const all = walk(outDir).filter((f) => relative(outDir, f) !== "sw.js");
      const entries = all.map((f) => ({
        file: relative(outDir, f),
        hash: createHash("sha1").update(readFileSync(f)).digest("hex"),
      }));
      const sw = buildServiceWorker(
        readFileSync(TEMPLATE, "utf8"),
        entries.map((e) => e.file),
        swVersion(entries),
      );
      writeFileSync(join(outDir, "sw.js"), sw);
    },
  };
};
