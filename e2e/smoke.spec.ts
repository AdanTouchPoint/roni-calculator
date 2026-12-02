import { expect, test } from "@playwright/test";
import { openApp } from "./helpers";

test("el menú abre cada flujo y se puede volver", async ({ page }) => {
  await openApp(page);
  await expect(page.getByRole("heading", { name: "RONI" })).toBeVisible();

  await page.getByRole("button", { name: /RONI real/ }).click();
  await expect(page.getByText("Paso 1 de 10")).toBeVisible();
  await page.getByRole("button", { name: "Atrás" }).click();

  await page.getByRole("button", { name: /RONI proyectado/ }).click();
  await expect(page.getByText("Paso 1 de 9")).toBeVisible();
  await page.getByRole("button", { name: "Ir al inicio" }).click();
  await expect(page.getByRole("heading", { name: "RONI" })).toBeVisible();
});

test("sin desbordamiento horizontal", async ({ page }) => {
  await openApp(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
});
