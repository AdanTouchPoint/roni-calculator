// Falla si hay colores literales fuera de src/brand/tokens.css.
// Todo color debe venir de una variable `--color-*` definida en :root.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = "src";
const ALLOWED = join("src", "brand", "tokens.css");
const EXT = /\.(css|tsx?|svg)$/;
const LITERAL = /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|lab|lch)\(/;

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const bad = [];
for (const file of walk(ROOT)) {
  if (!EXT.test(file) || file === ALLOWED || /\.test\.tsx?$/.test(file)) continue;
  readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    if (LITERAL.test(line)) bad.push(`${relative(".", file)}:${i + 1}: ${line.trim()}`);
  });
}

if (bad.length) {
  console.error("Colores literales fuera de tokens.css:\n" + bad.join("\n"));
  process.exit(1);
}
console.log("check-colors: OK, sin colores literales fuera de tokens.css");
