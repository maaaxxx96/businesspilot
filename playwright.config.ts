import { defineConfig } from "@playwright/test";
const port = Number(process.env.BUSINESSMETRICS_TEST_PORT ?? "3100");
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Ungültiger Playwright-Port.");
const url = "http://localhost:" + port;
export default defineConfig({
  testDir:"./e2e",workers:1,timeout:30_000,
  use:{baseURL:url,trace:"retain-on-failure"},
  webServer:process.env.BUSINESSMETRICS_EXTERNAL_TEST_SERVER === "1" ? undefined : {command:"node node_modules/next/dist/bin/next start -p " + port,url,timeout:90_000}
});
