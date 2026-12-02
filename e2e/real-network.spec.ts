import { expect, test } from "@playwright/test";
import { openApp } from "./helpers";

const openReal = async (page: import("@playwright/test").Page) => {
  await openApp(page);
  await page.getByRole("button", { name: /RONI real/ }).click();
};
const overflows = (page: import("@playwright/test").Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

test("demo: la red muestra $6,980,000 con 11 contactos", async ({ page }) => {
  await openReal(page);
  await page.getByRole("button", { name: "Ver un caso real (demo)" }).click();
  await expect(page.getByTestId("business-total")).toHaveText("$6,980,000");
  await expect(page.getByText("11 contactos · 3 generaciones · desde 2022")).toBeVisible();
  expect(await overflows(page)).toBe(false);
});

test("red propia: agrega dos contactos y el contador sube en vivo", async ({ page }) => {
  await openReal(page);
  await page.getByRole("button", { name: "Trazar mi red" }).click();
  await page.getByRole("button", { name: "Agregar mi primer contacto" }).click();

  const dialog = page.getByRole("dialog", { name: "Nuevo contacto" });
  await dialog.getByLabel("Nombre o iniciales").fill("Mara L.");
  await dialog.getByLabel("Duración").selectOption("12");
  await dialog.getByRole("button", { name: "Agregar a mi red" }).click();
  await expect(page.getByTestId("business-total")).toHaveText("$720,000");

  await page.getByRole("button", { name: "+ Contacto" }).click();
  await dialog.getByLabel("Nombre o iniciales").fill("Iván S.");
  await dialog.getByLabel("¿Quién te lo presentó?").selectOption({ label: "Mara L." });
  await dialog.getByLabel("Duración").selectOption("24");
  await dialog.getByRole("button", { name: "Agregar a mi red" }).click();

  await expect(page.getByTestId("business-total")).toHaveText("$2,160,000");
  await expect(page.getByText("2 contactos · 2 generaciones · desde 2022")).toBeVisible();
  await page.getByRole("button", { name: "Ver mi RONI" }).click();
  await expect(page.getByText("Paso 5 de 10")).toBeVisible();
});

test("la hoja de nuevo contacto cabe sin desbordar", async ({ page }) => {
  await openReal(page);
  await page.getByRole("button", { name: "Trazar mi red" }).click();
  await page.getByRole("button", { name: "Agregar mi primer contacto" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await overflows(page)).toBe(false);
});
