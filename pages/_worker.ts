import app from "../worker/index";
import type { Bindings } from "../worker/types";

type HandlerContext = Parameters<typeof app.fetch>[2];

/**
 * Entry point for Cloudflare Pages ("advanced mode"). scripts/build-pages.mjs bundles this file,
 * with Hono and the rest of the worker code, into dist/_worker.js.
 *
 * Pages gives this function every request, and passes `env`: the D1 binding, secrets, variables
 * and ASSETS, all set in the Pages project. They go straight to the same Hono app the Worker uses.
 */
export default {
  async fetch(request: Request, env: Bindings, ctx: HandlerContext): Promise<Response> {
    const { pathname } = new URL(request.url);

    // Built files (scripts and styles) go straight to Pages' file service.
    if (
      env.ASSETS &&
      pathname.startsWith("/assets/") &&
      (request.method === "GET" || request.method === "HEAD")
    ) {
      const asset = await env.ASSETS.fetch(request);
      const tagged = new Response(asset.body, asset);
      // Lets the test scripts tell whether this Worker handled the file.
      tagged.headers.set("X-Served-By", "pages-worker");
      return tagged;
    }

    return app.fetch(request, env, ctx);
  },
};