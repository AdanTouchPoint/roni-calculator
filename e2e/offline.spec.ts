import { expect, test, type Page } from "@playwright/test";
import { openApp } from "./helpers";

/** Espera a que el service worker esté activo y controlando la página. */
const waitForServiceWorker = async (page: Page) => {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  // La primera carga no está controlada hasta que el worker «reclama» la página.
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 15_000 });
};

// La recarga sin red con service worker no es posible en el WebKit de Playwright («internal error»):
// ahí solo se verifica el registro y lo guardado. Safari real se prueba a mano en un iPhone (modo avión).
const OFFLINE_RELOAD_NOTE = "Playwright WebKit no puede recargar sin red con un service worker";

test.describe("sin conexión", () => {
  test("el service worker se registra y guarda la app completa", async ({ page }) => {
    await openApp(page);
    await waitForServiceWorker(page);

    // Lo guardado incluye la app completa
    const cached = await page.evaluate(async () => {
      const key = (await caches.keys()).find((k) => k.startsWith("roni-precache-"))!;
      const requests = await (await caches.open(key)).keys();
      return requests.map((r) => new URL(r.url).pathname);
    });
    expect(cached).toContain("/");
    expect(cached.some((p) => /^\/assets\/index-.*\.js$/.test(p))).toBe(true);
    expect(cached.some((p) => /^\/assets\/index-.*\.css$/.test(p))).toBe(true);
    expect(cached).toContain("/brand/business-republic-deep-blue.png");
    expect(cached).toContain("/manifest.webmanifest");
  });

  test("la app abre sin internet", async ({ page, context, browserName }) => {
    test.skip(browserName === "webkit", OFFLINE_RELOAD_NOTE);
    await openApp(page);
    await waitForServiceWorker(page);
    await context.setOffline(true);
    await page.reload();
    // La aceptación del aviso se recuerda 24 h en el dispositivo: tampoco se pide sin conexión
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "RONI" })).toBeVisible();
    await expect(page.getByRole("img", { name: "Business Republic" })).toBeVisible();
    expect(await page.getByRole("img", { name: "Business Republic" }).evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  });

  test("el flujo real completo (demo) funciona sin internet, incluida la tarjeta como imagen", async ({ page, context, browserName }) => {
    test.skip(browserName === "webkit", OFFLINE_RELOAD_NOTE);
    await page.addInitScript(() => { Object.defineProperty(navigator, "canShare", { value: undefined }); });
    await openApp(page);
    await waitForServiceWorker(page);
    await context.setOffline(true);
    await page.reload();

    await page.getByRole("button", { name: /RONI real/ }).click();
    await page.getByRole("button", { name: "Ver un caso real (demo)" }).click();
    await expect(page.getByTestId("business-total")).toHaveText("$6,980,000");
    await page.getByRole("button", { name: "Ver mi RONI" }).click();
    await expect(page.getByRole("heading", { name: "Tu RONI: 27x" })).toBeVisible();
    await page.getByRole("button", { name: "¿Y si no hubieras dado seguimiento?" }).click();
    await page.getByRole("button", { name: "Activar el espejo" }).click();
    await page.getByRole("button", { name: /^Ana R\./ }).click();
    await expect(page.getByTestId("lost-total")).toHaveText("−$4,420,000");
    await page.getByRole("button", { name: "Apagar toda la red" }).click();
    await page.getByRole("button", { name: "Ver mi tarjeta RONI" }).click();

    const share = page.getByRole("button", { name: "Compartir tarjeta" });
    await expect(share).toBeEnabled({ timeout: 10_000 });
    const [download] = await Promise.all([page.waitForEvent("download"), share.click()]);
    expect(download.suggestedFilename()).toBe("mi-roni-27x.png");
  });

  test("el flujo proyectado funciona sin internet", async ({ page, context, browserName }) => {
    test.skip(browserName === "webkit", OFFLINE_RELOAD_NOTE);
    await openApp(page);
    await waitForServiceWorker(page);
    await context.setOffline(true);
    await page.reload();

    await page.getByRole("button", { name: /RONI proyectado/ }).click();
    await page.getByRole("button", { name: "Proyectar mi RONI" }).click();
    for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Siguiente" }).click();
    await page.getByRole("button", { name: "Ver mi proyección" }).click();
    await expect(page.getByTestId("projected-business")).toHaveText("$5,680,584");
    await page.getByRole("button", { name: "Ver mi RONI proyectado" }).click();
    await expect(page.getByRole("heading", { name: "Tu RONI proyectado: 30x" })).toBeVisible();
  });

  test("el manifiesto es válido y los íconos existen", async ({ page, request }) => {
    await openApp(page);
    const href = await page.locator('link[rel="manifest"]').getAttribute("href");
    const manifest = await (await request.get(href!)).json();
    expect(manifest).toMatchObject({ short_name: "RONI", display: "standalone", start_url: "/", lang: "es-MX" });
    const sizes = manifest.icons.map((i: { sizes: string; purpose?: string }) => `${i.sizes}${i.purpose ? ` ${i.purpose}` : ""}`);
    expect(sizes).toEqual(["192x192", "512x512", "512x512 maskable"]);
    for (const icon of manifest.icons) expect((await request.get(icon.src)).ok(), icon.src).toBe(true);
  });
});
