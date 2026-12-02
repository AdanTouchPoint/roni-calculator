import { shareSupport } from "./support";

const file = new File(["x"], "a.png", { type: "image/png" });
const nav = (canShare?: (d: ShareData) => boolean, share?: (d: ShareData) => Promise<void>) =>
  ({ canShare, share }) as unknown as Navigator;

describe("shareSupport", () => {
  it("en una página no segura (http en la red local) el menú de compartir no existe", () => {
    expect(shareSupport(nav(() => true, async () => {}), false, file)).toBe("insecure");
  });
  it("sin API de compartir → no soportado", () => {
    expect(shareSupport(nav(), true, file)).toBe("unsupported");
  });
  it("con API pero sin permitir archivos → no soportado", () => {
    expect(shareSupport(nav(() => false, async () => {}), true, file)).toBe("unsupported");
  });
  it("página segura con soporte de archivos → ok", () => {
    expect(shareSupport(nav(() => true, async () => {}), true, file)).toBe("ok");
  });
  it("canShare sin share tampoco sirve", () => {
    expect(shareSupport(nav(() => true), true, file)).toBe("unsupported");
  });
});
