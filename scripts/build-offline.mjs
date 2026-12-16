import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const scratch = await mkdtemp(join(tmpdir(), "businessmetrics-"));
try {
  await build({
    root,
    configFile: false,
    resolve: { alias: { "@": root } },
    build: {
      target: "es2022",
      outDir: scratch,
      emptyOutDir: false,
      minify: true,
      lib: {
        entry: join(root, "scripts/offline-entry.tsx"),
        name: "BusinessMetrics",
        formats: ["iife"],
        fileName: () => "app.js",
        cssFileName: "app"
      }
    },
    define: { "process.env.NODE_ENV": JSON.stringify("production") }
  });
  const js = (await readFile(join(scratch, "app.js"), "utf8")).replace(/<\/script/gi, "<\\/script");
  const css = (await readFile(join(scratch, "app.css"), "utf8")).replace(/<\/style/gi, "<\\/style");
  const html = `<!doctype html>
<html lang="de">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>BusinessMetrics · Offline</title>
<style>${css}</style></head>
<body><div id="root"></div><noscript>BusinessMetrics benötigt JavaScript.</noscript>
<script>${js}</script></body>
</html>`;
  await writeFile(join(root,"BusinessMetrics.html"), html);
} finally {
  await rm(scratch, { recursive:true, force:true });
}
