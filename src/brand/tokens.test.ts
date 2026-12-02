import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { contrast } from "./contrast";

/** Lee tokens.css y resuelve las variables, para verificar el contraste de la marca que realmente se publica. */
const css = readFileSync("src/brand/tokens.css", "utf8");

const declarations = (selector: string): Record<string, string> => {
  const start = css.indexOf(`${selector} {`);
  const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("\n}", start));
  const out: Record<string, string> = {};
  for (const m of body.matchAll(/(--[\w-]+):\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
};

const root = declarations(":root");
const mirror = { ...root, ...declarations(".theme-mirror") };

const resolve = (scope: Record<string, string>, name: string, depth = 0): string => {
  if (depth > 10) throw new Error(`Referencia circular en ${name}`);
  const value = scope[name];
  if (value === undefined) throw new Error(`Falta el token ${name}`);
  const ref = value.match(/^var\((--[\w-]+)\)$/);
  return ref ? resolve(scope, ref[1], depth + 1) : value;
};

const AA_TEXT = 4.5;
const AA_UI = 3; // texto grande y componentes de interfaz (borde de controles, foco)

type Pair = [fg: string, bg: string, min: number, why: string];
const pairs = (extra: Pair[] = []): Pair[] => [
  ["--color-text", "--color-bg", AA_TEXT, "texto principal"],
  ["--color-text-muted", "--color-bg", AA_TEXT, "texto secundario"],
  ["--color-text", "--color-surface", AA_TEXT, "texto sobre tarjetas"],
  ["--color-text-muted", "--color-surface", AA_TEXT, "texto secundario sobre tarjetas"],
  ["--color-text", "--color-surface-raised", AA_TEXT, "aviso de privacidad"],
  ["--color-text-muted", "--color-surface-raised", AA_TEXT, "texto del aviso de privacidad"],
  ["--color-on-primary", "--color-primary", AA_TEXT, "botón principal"],
  ["--color-on-accent", "--color-accent", AA_TEXT, "botón de acento"],
  ["--color-control-border", "--color-bg", AA_UI, "borde de campos y botones"],
  ["--color-focus", "--color-bg", AA_UI, "anillo de foco"],
  ["--color-loss", "--color-bg", AA_UI, "cifras de pérdida (texto grande)"],
  ["--color-net-center-text", "--color-net-center", AA_TEXT, "«TÚ» en la red"],
  ["--color-net-1-text", "--color-net-1", AA_TEXT, "iniciales, 1er grado"],
  ["--color-net-2-text", "--color-net-2", AA_TEXT, "iniciales, 2º grado"],
  ["--color-net-3-text", "--color-net-3", AA_TEXT, "iniciales, 3er grado"],
  ["--color-net-1", "--color-bg", AA_UI, "círculos de 1er grado"],
  ["--color-net-2", "--color-bg", AA_UI, "círculos de 2º grado"],
  ["--color-text-muted", "--color-bg", AA_TEXT, "leyendas"],
  ...extra,
];

describe("tokens de marca: valores oficiales", () => {
  it("Deep Blue, blanco y amarillo acento coinciden con el logo oficial", () => {
    expect(resolve(root, "--br-deep-blue").toLowerCase()).toBe("#0a1a28");
    expect(resolve(root, "--br-white").toLowerCase()).toBe("#ffffff");
    expect(resolve(root, "--br-accent").toLowerCase()).toBe("#c8ff00");
  });
  it("el manifiesto usa el Deep Blue como color de fondo y de tema", () => {
    const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));
    const deep = resolve(root, "--br-deep-blue").toLowerCase();
    expect(manifest.background_color.toLowerCase()).toBe(deep);
    expect(manifest.theme_color.toLowerCase()).toBe(deep);
  });
  it("el theme-color de index.html es el Deep Blue", () => {
    const html = readFileSync("index.html", "utf8");
    const color = html.match(/name="theme-color" content="(#[0-9a-fA-F]{6})"/)?.[1];
    expect(color?.toLowerCase()).toBe(resolve(root, "--br-deep-blue").toLowerCase());
  });
});

describe("contraste AA · tema base (Deep Blue)", () => {
  for (const [fg, bg, min, why] of pairs()) {
    it(`${why}: ${fg} sobre ${bg} ≥ ${min}`, () => {
      expect(contrast(resolve(root, fg), resolve(root, bg))).toBeGreaterThanOrEqual(min);
    });
  }
});

describe("contraste AA · tema RONI espejo", () => {
  for (const [fg, bg, min, why] of pairs()) {
    it(`${why}: ${fg} sobre ${bg} ≥ ${min}`, () => {
      expect(contrast(resolve(mirror, fg), resolve(mirror, bg))).toBeGreaterThanOrEqual(min);
    });
  }
  it("los círculos de la red se distinguen del fondo oscuro", () => {
    for (const net of ["--color-net-1", "--color-net-2", "--color-net-3"]) {
      expect(contrast(resolve(mirror, net), resolve(mirror, "--color-bg"))).toBeGreaterThanOrEqual(AA_UI);
    }
  });
});

describe("contraste AA · tarjeta Mi RONI (siempre oscura)", () => {
  for (const end of ["--color-card-from", "--color-card-to"]) {
    for (const [fg, why] of [["--color-card-text", "texto"], ["--color-card-muted", "texto secundario"]] as const) {
      it(`${why} (${fg}) sobre ${end} ≥ ${AA_TEXT}`, () => {
        expect(contrast(resolve(root, fg), resolve(root, end))).toBeGreaterThanOrEqual(AA_TEXT);
      });
    }
  }
  for (const fg of ["--color-card-accent", "--color-card-net-1", "--color-card-net-2", "--color-card-net-3"]) {
    it(`la red (${fg}) se ve sobre el recuadro oscuro ≥ ${AA_UI}`, () => {
      expect(contrast(resolve(root, fg), resolve(root, "--color-card-panel"))).toBeGreaterThanOrEqual(AA_UI);
    });
  }
});

describe("contraste AA · degradado de marca (tarjeta de inicio)", () => {
  for (const end of ["--br-deep-blue", "--br-indigo"]) {
    for (const fg of ["--br-white", "--br-accent"]) {
      it(`${fg} sobre ${end} ≥ ${AA_TEXT}`, () => {
        expect(contrast(resolve(root, fg), resolve(root, end))).toBeGreaterThanOrEqual(AA_TEXT);
      });
    }
  }
});

describe("uso de tokens", () => {
  const COMPONENT_VARS = new Set(["--i", "--pct", "--dx", "--dy", "--dur", "--delay"]);
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const p = join(dir, name);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });

  it("ninguna hoja de estilos ni componente usa un token que no existe", () => {
    const defined = new Set(Object.keys(root));
    const missing: string[] = [];
    for (const file of walk("src").filter((f) => /\.(css|tsx?)$/.test(f) && !f.endsWith("tokens.test.ts"))) {
      for (const m of readFileSync(file, "utf8").matchAll(/var\((--[\w-]+)/g)) {
        // Las fija el propio componente: escalonar animaciones (--i), relleno del slider (--pct)
        // y recorrido de los pulsos de la red (--dx, --dy, --dur, --delay)
        if (!defined.has(m[1]) && !COMPONENT_VARS.has(m[1])) missing.push(`${file}: ${m[1]}`);
      }
    }
    expect(missing).toEqual([]);
  });
});
