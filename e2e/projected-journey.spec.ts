import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { openApp } from "./helpers";

/** Recorrido completo del flujo proyectado (P1 a P9) con las cifras de la hoja de cálculo. */
const VIEWPORTS = [
  { name: "móvil 390×844", width: 390, height: 844 },
  { name: "tablet 768×1024", width: 768, height: 1024 },
];

const noOverflow = async (page: Page, where: string) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, `desborda horizontalmente en ${where}`).toBeLessThanOrEqual(0);
};
const step = (page: Page, n: number) => expect(page.getByText(`Paso ${n} de 9`)).toBeVisible();

for (const vp of VIEWPORTS) {
  test.describe(vp.name, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test("recorrido P1 → P9 con los valores de ejemplo", async ({ page }, testInfo) => {
      await page.addInitScript(() => { Object.defineProperty(navigator, "canShare", { value: undefined }); });
      await openApp(page);
      await page.getByRole("button", { name: /RONI proyectado/ }).click();
      await step(page, 1); await noOverflow(page, "P1");

      await page.getByRole("button", { name: "Proyectar mi RONI" }).click();
      await step(page, 2);
      await expect(page.getByTestId("value-per-client")).toHaveText("$255,000");
      await noOverflow(page, "P2");

      await page.getByRole("button", { name: "Siguiente" }).click();
      await step(page, 3); await noOverflow(page, "P3");

      await page.getByRole("button", { name: "Siguiente" }).click();
      await step(page, 4);
      await expect(page.getByTestId("new-contacts")).toHaveText("192");
      await expect(page.getByTestId("meetings")).toHaveText("62");
      await noOverflow(page, "P4");

      await page.getByRole("button", { name: "Siguiente" }).click();
      await step(page, 5);
      await expect(page.getByTestId("annual-investment")).toHaveText("$64,000");
      await expect(page.getByTestId("three-year-investment")).toHaveText("$192,000");
      await expect(page.getByTestId("cost-per-meeting")).toHaveText("$1,026");
      await noOverflow(page, "P5");

      await page.getByRole("button", { name: "Ver mi proyección" }).click();
      await step(page, 6);
      await expect(page.getByTestId("projected-business")).toHaveText("$5,680,584");
      await expect(page.getByTestId("projected-meta")).toHaveText("22 clientes · 23% llegan por referidos");
      await noOverflow(page, "P6");

      await page.getByRole("button", { name: "Ver mi RONI proyectado" }).click();
      await step(page, 7);
      await expect(page.getByRole("heading", { name: "Tu RONI proyectado: 30x" })).toBeVisible();
      await expect(page.getByTestId("year-1")).toHaveText("$1,193,400");
      await expect(page.getByTestId("year-2")).toHaveText("$2,068,560");
      await expect(page.getByTestId("year-3")).toHaveText("$2,418,624");
      await expect(page.getByTestId("break-even")).toHaveText("Mes 4");
      await expect(page.getByRole("radio", { name: /Conservador\s*15x/ })).toBeVisible();
      await expect(page.getByRole("radio", { name: /Optimista\s*44x/ })).toBeVisible();
      await noOverflow(page, "P7");

      await page.getByRole("button", { name: "¿Y si esperas?" }).click();
      await step(page, 8);
      await expect(page.getByTestId("cost-per-month")).toHaveText("−$206,856");
      await expect(page.getByTestId("cost-per-day")).toHaveText("−$6,895");
      await expect(page.getByTestId("lost-3y")).toHaveText("$5,680,584");
      await noOverflow(page, "P8");

      await page.getByRole("button", { name: "Ver mi plan para recuperar la inversión" }).click();
      await step(page, 9);
      await expect(page.getByText("22 clientes, $5,680,584 y un RONI de 30x")).toBeVisible();
      await noOverflow(page, "P9");

      // La imagen de la proyección se descarga como PNG de 1080×1350
      const share = page.getByRole("button", { name: "Compartir proyección como imagen" });
      await expect(share).toBeEnabled({ timeout: 10_000 });
      const [download] = await Promise.all([page.waitForEvent("download"), share.click()]);
      expect(download.suggestedFilename()).toBe("mi-roni-proyectado-30x.png");
      const path = testInfo.outputPath("mi-roni-proyectado.png");
      await download.saveAs(path);
      const png = readFileSync(path);
      expect([...png.subarray(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      expect(png.readUInt32BE(16)).toBe(1080);
      expect(png.readUInt32BE(20)).toBe(1350);
      expect(png.length).toBeGreaterThan(20_000);
      await testInfo.attach("mi-roni-proyectado.png", { path, contentType: "image/png" });
    });

    test("recorrido con otros supuestos: por proyecto, cierre 20 %", async ({ page }) => {
      await openApp(page);
      await page.getByRole("button", { name: /RONI proyectado/ }).click();
      await page.getByRole("button", { name: "Proyectar mi RONI" }).click();
      await page.getByRole("radio", { name: "Por proyecto" }).click();
      await expect(page.getByTestId("value-per-client")).toHaveText("$100,000");
      await page.getByRole("button", { name: "Siguiente" }).click();
      await page.getByLabel("De cada 10 reuniones, ¿cuántas cierras?").fill("2");
      await page.getByRole("button", { name: "Siguiente" }).click();
      await page.getByRole("button", { name: "Siguiente" }).click();
      await page.getByRole("button", { name: "Ver mi proyección" }).click();
      await page.getByRole("button", { name: "Ver mi RONI proyectado" }).click();
      // 12.48 directos/año, ticket $100,000: la proyección cambia y sigue siendo coherente
      await expect(page.getByRole("heading", { name: /^Tu RONI proyectado: \d+x$/ })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Tu RONI proyectado: 30x" })).toHaveCount(0);
      await noOverflow(page, "P7 con otros supuestos");
    });
  });
}
