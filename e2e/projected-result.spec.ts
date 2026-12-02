import { expect, test, type Page } from "@playwright/test";
import { openApp } from "./helpers";

const overflows = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

const toProjection = async (page: Page) => {
  await openApp(page);
  await page.getByRole("button", { name: /RONI proyectado/ }).click();
  await page.getByRole("button", { name: "Proyectar mi RONI" }).click();
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Siguiente" }).click();
  await page.getByRole("button", { name: "Ver mi proyección" }).click();
};

test("P6: la red se enciende año por año", async ({ page }) => {
  await toProjection(page);
  await expect(page.getByTestId("projected-business")).toHaveText("$5,680,584");
  await expect(page.getByTestId("projected-meta")).toHaveText("22 clientes · 23% llegan por referidos");
  expect(await overflows(page)).toBe(false);

  await page.getByRole("radio", { name: "Año 1" }).click();
  await expect(page.getByTestId("projected-business")).toHaveText("$1,193,400");
  expect(await page.locator('circle[data-lit="true"]').count()).toBe(5);
  expect(await page.locator('circle[data-lit="false"]').count()).toBe(17);
});

test("P7: 30x con escenarios 15x / 30x / 44x", async ({ page }) => {
  await toProjection(page);
  await page.getByRole("button", { name: "Ver mi RONI proyectado" }).click();
  await expect(page.getByRole("heading", { name: "Tu RONI proyectado: 30x" })).toBeVisible();
  await expect(page.getByTestId("break-even")).toHaveText("Mes 4");
  expect(await overflows(page)).toBe(false);

  await page.getByRole("radio", { name: /Conservador/ }).click();
  await expect(page.getByRole("heading", { name: "Tu RONI proyectado: 15x" })).toBeVisible();
  await page.getByRole("radio", { name: /Optimista/ }).click();
  await expect(page.getByRole("heading", { name: "Tu RONI proyectado: 44x" })).toBeVisible();
  await page.getByRole("button", { name: "¿Y si esperas?" }).click();
  await expect(page.getByText("Paso 8 de 9")).toBeVisible();
});
