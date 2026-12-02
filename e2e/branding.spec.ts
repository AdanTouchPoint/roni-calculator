import { expect, test } from "@playwright/test";
import { openApp } from "./helpers";

test("la marca de BR se aplica: colores oficiales, fuente Albert Sans, logo y favicon", async ({ page, request }) => {
  await openApp(page);

  // Colores oficiales desde las variables de :root
  const tokens = await page.evaluate(() => {
    const css = getComputedStyle(document.documentElement);
    const get = (n: string) => css.getPropertyValue(n).trim().toLowerCase();
    return { deep: get("--br-deep-blue"), accent: get("--br-accent"), white: get("--br-white") };
  });
  // El empaquetado de producción puede abreviar #ffffff a #fff: es el mismo color.
  const full = (hex: string) => (hex.length === 4 ? `#${[...hex.slice(1)].map((c) => c + c).join("")}` : hex);
  expect({ deep: full(tokens.deep), accent: full(tokens.accent), white: full(tokens.white) }).toEqual({
    deep: "#0a1a28", accent: "#c8ff00", white: "#ffffff",
  });

  // Tipografía de la marca
  const font = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  expect(font).toContain("Albert Sans");

  // Logo oficial en el encabezado de inicio
  const logo = page.getByRole("img", { name: "Business Republic" });
  await expect(logo).toBeVisible();
  expect(await logo.evaluate((img: HTMLImageElement) => img.naturalWidth > 0)).toBe(true);

  // Favicon, ícono de iPhone y color de la barra del navegador
  const links = await page.evaluate(() =>
    [...document.querySelectorAll("link[rel~=icon], link[rel=apple-touch-icon]")].map((l) => (l as HTMLLinkElement).getAttribute("href")),
  );
  expect(links).toEqual(["/brand/favicon-light.png", "/brand/favicon-dark.png", "/brand/apple-touch-icon.png"]);
  for (const href of links) expect((await request.get(href!)).ok(), `no carga ${href}`).toBe(true);
  expect(await page.locator('meta[name="theme-color"]').getAttribute("content")).toBe("#0A1A28");
});

test("el botón principal y el de acento usan el amarillo oficial sobre Deep Blue", async ({ page }) => {
  await openApp(page);
  await page.getByRole("button", { name: /RONI real/ }).click();
  const color = (name: string) =>
    page.getByRole("button", { name }).evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(await color("Trazar mi red")).toBe("rgb(200, 255, 0)");
  expect(await page.locator("body").evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(10, 26, 40)");

  await page.getByRole("button", { name: "Ver un caso real (demo)" }).click();
  await page.getByRole("button", { name: "Ver mi RONI" }).click();
  expect(await color("¿Y si no hubieras dado seguimiento?")).toBe("rgb(200, 255, 0)");
});
