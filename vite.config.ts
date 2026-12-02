import { defineConfig } from "vitest/config";
import basicSsl from "@vitejs/plugin-basic-ssl";
import react from "@vitejs/plugin-react";
import { serviceWorker } from "./src/pwa/swBuild";

export default defineConfig({
  // DEV_HTTPS=1 sirve con HTTPS (certificado local) para probar el menú de compartir desde un celular.
  plugins: [react(), serviceWorker(), ...(process.env.DEV_HTTPS ? [basicSsl()] : [])],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
