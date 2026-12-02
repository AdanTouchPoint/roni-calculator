import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { openApp } from "./helpers";

/** Axe con las reglas de WCAG 2.0/2.1/2.2 nivel A y AA. */
const audit = async (page: Page, where: string) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const summary = violations.map((v) => `${v.id} (${v.nodes.length}): ${v.help} → ${v.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(" | ")}`);
  expect(summary, `Problemas de accesibilidad en ${where}`).toEqual([]);
};

const click = (page: Page, name: string | RegExp) => page.getByRole("button", { name }).click();

test("accesibilidad: inicio", async ({ page }) => {
  await openApp(page);
  await audit(page, "inicio");
});

test("accesibilidad: flujo real, pantallas 01 a 10 (red propia y demo)", async ({ page }) => {
  await openApp(page);
  await click(page, /RONI real/);
  await audit(page, "01 inicio");

  await click(page, "Trazar mi red");
  await audit(page, "02 origen e inversión");

  await click(page, "Agregar mi primer contacto");
  await audit(page, "03 nuevo contacto (hoja)");
  const sheet = page.getByRole("dialog", { name: "Nuevo contacto" });
  await sheet.getByLabel("Nombre o iniciales").fill("Ana R.");
  await sheet.getByRole("radio", { name: "Alianza" }).click();
  await sheet.getByRole("button", { name: "Agregar a mi red" }).click();
  await audit(page, "04 red con un contacto");

  // Demo: red completa y resto de pantallas
  await page.getByRole("button", { name: "Atrás" }).click();
  await page.getByRole("button", { name: "Atrás" }).click();
  await click(page, "Ver un caso real (demo)");
  await audit(page, "04 red del caso compuesto");
  await click(page, "Ver mi RONI");
  await audit(page, "05 revelación");
  await click(page, "Ver la cadena de Ana R.");
  await audit(page, "06 cadena");
  await click(page, "¿Y si no le hubieras dado seguimiento?");
  await audit(page, "07 transición al espejo");
  await click(page, "Activar el espejo");
  await audit(page, "08 espejo, sin corte");
  await page.getByRole("button", { name: /^Ana R\./ }).click();
  await audit(page, "08 espejo, con corte");
  await click(page, "Apagar toda la red");
  await audit(page, "09 apagar la red");
  await click(page, "Ver mi tarjeta RONI");
  await audit(page, "10 cierre");
});

test("accesibilidad: flujo proyectado, P1 a P9", async ({ page }) => {
  await openApp(page);
  await click(page, /RONI proyectado/);
  await audit(page, "P1");
  await click(page, "Proyectar mi RONI");
  await audit(page, "P2");
  await click(page, "Siguiente");
  await audit(page, "P3");
  await click(page, "Siguiente");
  await audit(page, "P4");
  await click(page, "Siguiente");
  await audit(page, "P5");
  await click(page, "Ver mi proyección");
  await audit(page, "P6");
  await click(page, "Ver mi RONI proyectado");
  await audit(page, "P7");
  await click(page, "¿Y si esperas?");
  await audit(page, "P8");
  await click(page, "Ver mi plan para recuperar la inversión");
  await audit(page, "P9");
});

test("teclado: se puede recorrer la red y abrir una cadena sin ratón", async ({ page }) => {
  await openApp(page);
  await click(page, /RONI real/);
  await click(page, "Ver un caso real (demo)");
  const ana = page.getByRole("button", { name: /^Ana R\./ });
  await ana.focus();
  await expect(ana).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Ana R. vale $4,420,000 en tu negocio" })).toBeVisible();
  // el foco quedó en el título de la nueva pantalla
  await expect(page.getByRole("heading", { name: /Ana R\. vale/ })).toBeFocused();
});

test("área táctil: botones y controles miden al menos 44 px", async ({ page }) => {
  await openApp(page);
  await click(page, /RONI real/);
  await click(page, "Trazar mi red");
  const small = await page.evaluate(() => {
    const out: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>("button, input, select, a[href]")) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.height < 44 - 0.5 || r.width < 44 - 0.5) out.push(`${el.tagName} "${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30)}" ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
    return out;
  });
  expect(small).toEqual([]);
});

test("área táctil: los círculos de la red tienen zona táctil de al menos 44 px", async ({ page }) => {
  // Sin animaciones: los círculos aparecen creciendo y la medición caería a mitad del efecto.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openApp(page);
  await click(page, /RONI real/);
  await click(page, "Ver un caso real (demo)");
  const smallest = await page.evaluate(() => {
    const sizes = [...document.querySelectorAll<SVGCircleElement>(".network__hit")].map((c) => {
      const r = c.getBoundingClientRect();
      return Math.min(r.width, r.height);
    });
    return { count: sizes.length, min: Math.min(...sizes) };
  });
  expect(smallest.count).toBe(11);
  expect(smallest.min).toBeGreaterThanOrEqual(43);
});
