import { expect, test, type Page } from "@playwright/test";
import { openApp } from "./helpers";

const overflows = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

const toStep = async (page: Page, target: number) => {
  await openApp(page);
  await page.getByRole("button", { name: /RONI proyectado/ }).click();
  await page.getByRole("button", { name: "Proyectar mi RONI" }).click();
  for (let step = 2; step < target; step++) await page.getByRole("button", { name: "Siguiente" }).click();
};

test("P3: los controles deslizantes cambian el valor y no desbordan", async ({ page }) => {
  await toStep(page, 3);
  await expect(page.getByRole("heading", { name: "¿Qué tan bien conviertes?" })).toBeVisible();
  const slider = page.getByLabel("De cada 10 reuniones, ¿cuántas cierras?");
  await slider.fill("3");
  await expect(slider).toHaveValue("3");
  expect(await overflows(page)).toBe(false);
});

test("P4: 192 contactos y 62 reuniones; los botones recalculan", async ({ page }) => {
  await toStep(page, 4);
  await expect(page.getByTestId("new-contacts")).toHaveText("192");
  await expect(page.getByTestId("meetings")).toHaveText("62");
  await page.getByRole("group", { name: /Eventos BR al mes/ }).getByRole("button", { name: "Aumentar" }).click();
  await expect(page.getByTestId("new-contacts")).toHaveText("288");
  expect(await overflows(page)).toBe(false);
});

test("P5: $64,000, $192,000 y $1,026; avanza a la proyección", async ({ page }) => {
  await toStep(page, 5);
  await expect(page.getByTestId("annual-investment")).toHaveText("$64,000");
  await expect(page.getByTestId("three-year-investment")).toHaveText("$192,000");
  await expect(page.getByTestId("cost-per-meeting")).toHaveText("$1,026");
  expect(await overflows(page)).toBe(false);
  await page.getByRole("button", { name: "Ver mi proyección" }).click();
  await expect(page.getByText("Paso 6 de 9")).toBeVisible();
});
