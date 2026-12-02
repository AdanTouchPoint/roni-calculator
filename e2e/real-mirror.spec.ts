import { expect, test, type Page } from "@playwright/test";
import { openApp } from "./helpers";

const overflows = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

const toMirror = async (page: Page) => {
  await openApp(page);
  await page.getByRole("button", { name: /RONI real/ }).click();
  await page.getByRole("button", { name: "Ver un caso real (demo)" }).click();
  await page.getByRole("button", { name: "Ver mi RONI" }).click();
  await page.getByRole("button", { name: "¿Y si no hubieras dado seguimiento?" }).click();
};

test("espejo: transición, cortar a Ana R. y apagar toda la red", async ({ page }) => {
  await toMirror(page);
  await expect(page.getByRole("heading", { name: "Ahora veamos lo que no existiría." })).toBeVisible();
  expect(await overflows(page)).toBe(false);

  await page.getByRole("button", { name: "Activar el espejo" }).click();
  await page.getByRole("button", { name: /^Ana R\./ }).click();
  await expect(page.getByTestId("lost-total")).toHaveText("−$4,420,000");
  await expect(page.getByTestId("remaining-total")).toHaveText("$2,560,000");
  expect(await overflows(page)).toBe(false);

  await page.getByRole("button", { name: "Apagar toda la red" }).click();
  await expect(page.getByTestId("network-off-total")).toHaveText("−$6,980,000");
  await expect(page.getByText("No invertir te habría costado 27 veces lo que te ahorrabas.")).toBeVisible();
  expect(await overflows(page)).toBe(false);
});

test("el fondo oscuro del espejo se quita al volver a la red", async ({ page }) => {
  await toMirror(page);
  const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const dark = await bg();
  await page.getByRole("button", { name: "Volver a mi RONI" }).click();
  expect(await bg()).not.toBe(dark);
});
