import { expect, test, type Page } from "@playwright/test";
import { openApp } from "./helpers";

const overflows = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
const openProjected = async (page: Page) => {
  await openApp(page);
  await page.getByRole("button", { name: /RONI proyectado/ }).click();
};

test("P1 → P2: valores de ejemplo y $255,000 por cliente", async ({ page }) => {
  await openProjected(page);
  await expect(page.getByRole("heading", { name: "¿Cuánto podría generarte tu red en Business Republic?" })).toBeVisible();
  expect(await overflows(page)).toBe(false);

  await page.getByRole("button", { name: "Proyectar mi RONI" }).click();
  await expect(page.getByText("Paso 2 de 9")).toBeVisible();
  await expect(page.getByTestId("value-per-client")).toHaveText("$255,000");
  expect(await overflows(page)).toBe(false);
});

test("P2: cambiar el modelo y los datos recalcula y permite avanzar", async ({ page }) => {
  await openProjected(page);
  await page.getByRole("button", { name: "Proyectar mi RONI" }).click();
  await page.getByLabel("Producto o servicio").fill("Consultoría fiscal");
  await page.getByRole("radio", { name: "Recurrente" }).click();
  await page.getByLabel("Duración del contrato").selectOption("24");
  await expect(page.getByTestId("value-per-client")).toHaveText("$1,440,000");
  await page.getByRole("button", { name: "Siguiente" }).click();
  await expect(page.getByText("Paso 3 de 9")).toBeVisible();
});

test("desde el cierre del flujo real, «Calcula el tuyo» arranca el proyectado limpio", async ({ page }) => {
  await openApp(page);
  await page.getByRole("button", { name: /RONI real/ }).click();
  await page.getByRole("button", { name: "Ver un caso real (demo)" }).click();
  await page.getByRole("button", { name: "Ver mi RONI" }).click();
  await page.getByRole("button", { name: "¿Y si no hubieras dado seguimiento?" }).click();
  await page.getByRole("button", { name: "Activar el espejo" }).click();
  await page.getByRole("button", { name: "Apagar toda la red" }).click();
  await page.getByRole("button", { name: "Ver mi tarjeta RONI" }).click();
  await page.getByRole("button", { name: "Calcula el tuyo en 2 minutos" }).click();
  await expect(page.getByText("Paso 1 de 9")).toBeVisible();
  await expect(page.getByText("RONI proyectado · Nuevos miembros")).toBeVisible();
});
