import { build } from "esbuild";
import { access, stat, writeFile } from "node:fs/promises";

// With --routes, static files skip the Worker. Without it, every request goes through the Worker.
const withRoutes = process.argv.includes("--routes");

try {
  await access("dist/index.html");
} catch {
  console.error("dist/index.html was not found. Run `npm run build` first.");
  process.exit(1);
}

await build({
  entryPoints: ["pages/_worker.ts"],
  outfile: "dist/_worker.js",
  bundle: true,
  format: "esm",
  platform: "neutral",
  target: "es2022",
  mainFields: ["module", "main"],
  conditions: ["workerd", "worker", "browser"],
  legalComments: "none",
  logLevel: "warning",
});

const size = (await stat("dist/_worker.js")).size;
console.log(`dist/_worker.js written (${Math.round(size / 1024)} KB)`);

if (withRoutes) {
  const routes = {
    version: 1,
    include: ["/*"],
    exclude: ["/assets/*", "/favicon.svg", "/images/*"],
  };
  await writeFile("dist/_routes.json", `${JSON.stringify(routes, null, 2)}\n`);
  console.log("dist/_routes.json written: static files skip the Worker.");
} else {
  console.log("No _routes.json written: every request goes through the Worker.");
}