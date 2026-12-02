import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { openApp } from "./helpers";

const toClose = async (page: Page) => {
  await openApp(page);
  await page.getByRole("button", { name: /RONI real/ }).click();
  await page.getByRole("button", { name: "Ver un caso real (demo)" }).click();
  await page.getByRole("button", { name: "Ver mi RONI" }).click();
  await page.getByRole("button", { name: "¿Y si no hubieras dado seguimiento?" }).click();
  await page.getByRole("button", { name: "Activar el espejo" }).click();
  await page.getByRole("button", { name: "Apagar toda la red" }).click();
  await page.getByRole("button", { name: "Ver mi tarjeta RONI" }).click();
};

test("la tarjeta Mi RONI se descarga como un PNG de 1080×1350", async ({ page }, testInfo) => {
  // Fuerza el camino de descarga: sin hoja de compartir del sistema.
  await page.addInitScript(() => { Object.defineProperty(navigator, "canShare", { value: undefined }); });
  await toClose(page);

  const share = page.getByRole("button", { name: "Compartir tarjeta" });
  await expect(share).toBeEnabled({ timeout: 10_000 });
  const [download] = await Promise.all([page.waitForEvent("download"), share.click()]);

  expect(download.suggestedFilename()).toBe("mi-roni-27x.png");
  const path = testInfo.outputPath("mi-roni.png");
  await download.saveAs(path);
  const png = readFileSync(path);
  expect([...png.subarray(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  expect(png.readUInt32BE(16)).toBe(1080);
  expect(png.readUInt32BE(20)).toBe(1350);
  expect(png.length).toBeGreaterThan(20_000); // no es un lienzo vacío
  await testInfo.attach("mi-roni.png", { path, contentType: "image/png" });
  await expect(page.getByRole("status")).toContainText("Descargamos la imagen.");
});

test("la pantalla de cierre no desborda y «Calcula el tuyo» abre el flujo proyectado", async ({ page }) => {
  await toClose(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
  await page.getByRole("button", { name: "Calcula el tuyo en 2 minutos" }).click();
  await expect(page.getByText("Paso 1 de 9")).toBeVisible();
});
