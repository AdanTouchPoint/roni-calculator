import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { acceptLegal } from "./helpers";

const dialog = (page: import("@playwright/test").Page) => page.getByRole("dialog", { name: "Aviso de privacidad" });

test("el aviso aparece al abrir la app, con el texto sobre datos que no se guardan", async ({ page }) => {
  await page.goto("/");
  await expect(dialog(page)).toBeVisible();
  await expect(dialog(page)).toContainText("No se almacena en ninguna base de datos ni se envía a ningún servidor");
  await expect(dialog(page)).toContainText("únicamente para realizar los cálculos en el momento en que usa la aplicación");
  await dialog(page).getByRole("button", { name: "Ver más" }).click();
  await expect(dialog(page).getByText(/no constituyen asesoramiento profesional ni garantía de resultados futuros/)).toBeVisible();
});

test("el aviso abre resumido: dos párrafos visibles y «Ver más» despliega el resto", async ({ page }) => {
  await page.goto("/");
  const d = dialog(page);
  await expect(d.getByText(/Solo sale de su dispositivo/)).toBeHidden();
  await expect(d.getByText(/estimaciones informativas/)).toBeHidden();
  await expect(d.getByRole("button", { name: "Ver más" })).toHaveAttribute("aria-expanded", "false");
  await d.getByRole("button", { name: "Ver más" }).click();
  await expect(d.getByText(/Solo sale de su dispositivo/)).toBeVisible();
  await expect(d.getByRole("button", { name: "Ver menos" })).toHaveAttribute("aria-expanded", "true");
  await d.getByRole("button", { name: "Ver menos" }).click();
  await expect(d.getByText(/estimaciones informativas/)).toBeHidden();
  // casilla y botón siguen a la vista sin necesidad de desplazarse
  await expect(d.getByRole("button", { name: "Continuar" })).toBeInViewport();
});

test("no se puede usar la app por detrás: «Continuar» exige la casilla y Escape no lo cierra", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Continuar" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toBeVisible();
  // El inicio está inerte: un navegador real no lo expone ni deja tocarlo
  expect(await page.locator("main.app").evaluate((el) => (el as HTMLElement).inert)).toBe(true);
  // Intentar tocar una opción por detrás del aviso no hace nada (el aviso recibe el toque)
  await expect(page.getByRole("button", { name: /RONI real/ }).click({ timeout: 1500 })).rejects.toThrow();
  await expect(page.getByText(/Paso \d+ de/)).toHaveCount(0);
  await expect(dialog(page)).toBeVisible();
});

test("al aceptar se puede usar la app y el aviso no vuelve a salir al regresar al inicio", async ({ page }) => {
  await page.goto("/");
  await acceptLegal(page);
  await expect(page.getByRole("heading", { name: "RONI" })).toBeFocused();
  await page.getByRole("button", { name: /RONI proyectado/ }).click();
  await expect(page.getByText("Paso 1 de 9")).toBeVisible();
  await page.getByRole("button", { name: "Ir al inicio" }).click();
  await expect(page.getByRole("button", { name: /RONI real/ })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("al recargar o abrir otra pestaña dentro de 24 horas ya no vuelve a pedirse", async ({ page, context }) => {
  await page.goto("/");
  await acceptLegal(page);
  await page.reload();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /RONI real/ })).toBeEnabled();

  const other = await context.newPage();
  await other.goto("/");
  await expect(other.getByRole("dialog")).toHaveCount(0);
  await expect(other.getByRole("button", { name: /RONI proyectado/ })).toBeVisible();
});

test.describe("vigencia de 24 horas", () => {
  const HOUR = 60 * 60 * 1000;
  const reloadWithAcceptedHoursAgo = async (page: import("@playwright/test").Page, hours: number) => {
    await page.goto("/");
    await acceptLegal(page);
    await page.evaluate((ago) => localStorage.setItem("roni.legal.acceptedAt", String(Date.now() - ago)), hours * HOUR);
    await page.reload();
  };

  test("a las 23 horas todavía no se pide", async ({ page }) => {
    await reloadWithAcceptedHoursAgo(page, 23);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
  test("a las 25 horas vuelve a pedirse", async ({ page }) => {
    await reloadWithAcceptedHoursAgo(page, 25);
    await expect(dialog(page)).toBeVisible();
    await acceptLegal(page); // y al aceptar de nuevo se renueva la vigencia
    await page.reload();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
  test("un valor dañado se ignora y se vuelve a pedir", async ({ page }) => {
    await page.goto("/");
    await acceptLegal(page);
    await page.evaluate(() => localStorage.setItem("roni.legal.acceptedAt", "no-es-una-fecha"));
    await page.reload();
    await expect(dialog(page)).toBeVisible();
  });
});

test("el aviso respeta las reglas de accesibilidad (axe, WCAG AA)", async ({ page }) => {
  await page.goto("/");
  await expect(dialog(page)).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
});

test("el aviso se ve completo en pantalla chica: casilla y botón a la vista, sin desborde", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("checkbox")).toBeInViewport();
  await expect(page.getByRole("button", { name: "Continuar" })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});

test.describe("lo que dice el aviso es cierto", () => {
  test("recorrer toda la app solo recuerda la hora del aviso y no envía datos a ningún sitio", async ({ page, baseURL }) => {
    const requests: { method: string; host: string; body: string | null }[] = [];
    page.on("request", (r) => requests.push({ method: r.method(), host: new URL(r.url()).host, body: r.postData() }));

    await page.goto("/");
    await acceptLegal(page);

    // Flujo real con datos propios, incluida una persona con nombre
    await page.getByRole("button", { name: /RONI real/ }).click();
    await page.getByRole("button", { name: "Trazar mi red" }).click();
    await page.getByRole("button", { name: "Agregar mi primer contacto" }).click();
    const sheet = page.getByRole("dialog", { name: "Nuevo contacto" });
    await sheet.getByLabel("Nombre o iniciales").fill("Persona Secreta SA");
    await sheet.getByRole("button", { name: "Agregar a mi red" }).click();
    await page.getByRole("button", { name: "Ver mi RONI" }).click();

    // Flujo proyectado con un producto escrito a mano
    await page.getByRole("button", { name: "Ir al inicio" }).click();
    await page.getByRole("button", { name: /RONI proyectado/ }).click();
    await page.getByRole("button", { name: "Proyectar mi RONI" }).click();
    await page.getByLabel("Producto o servicio").fill("Producto Confidencial");
    await page.getByRole("button", { name: "Siguiente" }).click();

    // 1) En el dispositivo solo queda la hora en que se aceptó el aviso; nada de lo capturado, ni cookies
    const storage = await page.evaluate(async () => ({
      local: Object.entries(localStorage),
      session: Object.keys(sessionStorage).length,
      cookies: document.cookie,
      databases: (await indexedDB.databases?.())?.length ?? 0,
    }));
    expect(storage.local.map(([key]) => key)).toEqual(["roni.legal.acceptedAt"]);
    expect(storage.local[0][1]).toMatch(/^\d+$/);
    expect(JSON.stringify(storage.local)).not.toMatch(/Persona Secreta|Producto Confidencial/);
    expect({ session: storage.session, cookies: storage.cookies, databases: storage.databases }).toEqual({ session: 0, cookies: "", databases: 0 });
    expect(await page.context().cookies()).toEqual([]); // ninguna cookie, ni siquiera de Vercel

    // 2) Nada sale: solo peticiones GET al propio sitio y a las tipografías de Google, sin los datos capturados
    const own = new URL(baseURL!).host;
    const allowed = new Set([own, "fonts.googleapis.com", "fonts.gstatic.com"]);
    expect(requests.filter((r) => r.method !== "GET")).toEqual([]);
    expect(requests.filter((r) => !allowed.has(r.host)).map((r) => r.host)).toEqual([]);
    expect(requests.filter((r) => r.body)).toEqual([]);
  });
});
