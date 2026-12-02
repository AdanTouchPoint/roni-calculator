import { readFileSync } from "node:fs";
import { buildServiceWorker, precacheList, swVersion } from "./swBuild";

const template = readFileSync("src/pwa/sw.template.js", "utf8");

describe("precacheList", () => {
  it("incluye «/» y las rutas publicadas, sin sw.js ni mapas", () => {
    expect(precacheList(["index.html", "assets/app-1.js", "assets/app-1.js.map", "sw.js", "brand/logo.png"])).toEqual([
      "/", "/assets/app-1.js", "/brand/logo.png", "/index.html",
    ]);
  });
  it("normaliza separadores de Windows", () => {
    expect(precacheList(["brand\\logo.png"])).toEqual(["/", "/brand/logo.png"]);
  });
});

describe("swVersion", () => {
  const a = [{ file: "index.html", hash: "1" }, { file: "app.js", hash: "2" }];
  it("es estable para los mismos archivos, sin importar el orden", () => {
    expect(swVersion(a)).toBe(swVersion([...a].reverse()));
    expect(swVersion(a)).toHaveLength(12);
  });
  it("cambia si cambia el contenido o la lista de archivos", () => {
    expect(swVersion([{ file: "index.html", hash: "1" }, { file: "app.js", hash: "3" }])).not.toBe(swVersion(a));
    expect(swVersion([...a, { file: "x.css", hash: "4" }])).not.toBe(swVersion(a));
  });
});

describe("buildServiceWorker", () => {
  const sw = buildServiceWorker(template, ["index.html", "assets/app-1.js", "sw.js"], "abc123def456");

  it("sustituye la versión y la lista, sin dejar marcadores", () => {
    expect(sw).toContain('const VERSION = "abc123def456";');
    expect(sw).toContain('"/assets/app-1.js"');
    expect(sw).not.toContain("__VERSION__");
    expect(sw).not.toContain("__FILES__");
    expect(sw).not.toContain('"/sw.js"');
  });
  it("es JavaScript válido", () => {
    expect(() => new Function(sw)).not.toThrow();
  });
  it("guarda la app al instalar y limpia versiones viejas al activar", () => {
    expect(sw).toContain("addAll(FILES)");
    expect(sw).toContain('key.startsWith("roni-precache-") && key !== PRECACHE');
  });
  it("busca en la caché ignorando «Vary» (los servidores que responden Vary: Origin rompían el modo sin conexión)", () => {
    expect(sw.match(/ignoreVary: true/g)).toHaveLength(2);
  });
  it("las navegaciones se sirven desde la app guardada y la tipografía se cachea aparte", () => {
    expect(sw).toContain('request.mode === "navigate"');
    expect(sw).toContain('caches.match("/index.html", { ignoreVary: true })');
    expect(sw).toContain("fonts.gstatic.com");
  });
});
