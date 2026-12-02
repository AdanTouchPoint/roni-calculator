import { expect, test } from "@playwright/test";
import { openApp } from "./helpers";

test("trazar mi red: pantalla 01 → 02 con inversión de $64,000", async ({ page }) => {
  await openApp(page);
  await page.getByRole("button", { name: /RONI real/ }).click();
  await page.getByRole("button", { name: "Trazar mi red" }).click();
  await expect(page.getByText("Paso 2 de 10")).toBeVisible();
  await expect(page.getByTestId("annual-investment")).toHaveText("$64,000");

  await page.getByLabel("Membresía anual (MXN)").fill("150000");
  await expect(page.getByTestId("annual-investment")).toHaveText("$174,000");

  await page.getByRole("button", { name: "Agregar mi primer contacto" }).click();
  await expect(page.getByText("Paso 3 de 10")).toBeVisible();
});

test("caso real: entra directo al paso 4", async ({ page }) => {
  await openApp(page);
  await page.getByRole("button", { name: /RONI real/ }).click();
  await page.getByRole("button", { name: "Ver un caso real (demo)" }).click();
  await expect(page.getByText("Paso 4 de 10")).toBeVisible();
  await expect(page.getByText("Datos de ejemplo")).toBeVisible();
});

test("las pantallas 01 y 02 no desbordan horizontalmente", async ({ page }) => {
  await openApp(page);
  await page.getByRole("button", { name: /RONI real/ }).click();
  const overflows = () => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(await overflows()).toBe(false);
  await page.getByRole("button", { name: "Trazar mi red" }).click();
  expect(await overflows()).toBe(false);
});
