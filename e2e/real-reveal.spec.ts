import { expect, test } from "@playwright/test";
import { openApp } from "./helpers";

const overflows = (page: import("@playwright/test").Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

const openReveal = async (page: import("@playwright/test").Page) => {
  await openApp(page);
  await page.getByRole("button", { name: /RONI real/ }).click();
  await page.getByRole("button", { name: "Ver un caso real (demo)" }).click();
  await page.getByRole("button", { name: "Ver mi RONI" }).click();
};

test("demo: la revelación muestra 27x y el contacto más valioso", async ({ page }) => {
  await openReveal(page);
  await expect(page.getByRole("heading", { name: "Tu RONI: 27x" })).toBeVisible();
  await expect(page.getByTestId("investment")).toHaveText("$256,000");
  await expect(page.getByTestId("business")).toHaveText("$6,980,000");
  await expect(page.getByText("No te compró nada. Te abrió 3 contactos y $4,420,000.")).toBeVisible();
  expect(await overflows(page)).toBe(false);
});

test("demo: de la revelación a la cadena de Ana R. y de vuelta", async ({ page }) => {
  await openReveal(page);
  await page.getByRole("button", { name: "Ver la cadena de Ana R." }).click();
  await expect(page.getByRole("heading", { name: "Ana R. vale $4,420,000 en tu negocio" })).toBeVisible();
  await expect(page.getByTestId("chain-total")).toHaveText("$4,420,000");
  expect(await overflows(page)).toBe(false);
  await page.getByRole("button", { name: "Atrás" }).click();
  await expect(page.getByText("Paso 5 de 10")).toBeVisible();
});

test("demo: tocar un círculo de la red abre su cadena", async ({ page }) => {
  await openApp(page);
  await page.getByRole("button", { name: /RONI real/ }).click();
  await page.getByRole("button", { name: "Ver un caso real (demo)" }).click();
  await page.getByRole("button", { name: /^Sofía T\./ }).click();
  await expect(page.getByRole("heading", { name: "Sofía T. vale $4,320,000 en tu negocio" })).toBeVisible();
});
