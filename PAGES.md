# Cloudflare Pages deployment

This repository can deploy to Cloudflare Pages as well as to the Worker. The Worker (`wrangler.toml`,
`npm run build`) is unchanged. Pages uses its own build command and its own settings.

## Pages project settings
- Production branch: `pages-migration` (until cutover)
- Framework preset: None
- Build command: `npm run build:pages`  (later `npm run build:pages:routes`)
- Build output directory: `dist`
- Root directory: `/`
- Automatic builds: production branch only
- Compatibility date: 2026-01-01
- Variable NODE_VERSION = 22, only if the build complains about Node
- Web Analytics auto-install: off

## Bindings (Settings > Bindings)
- D1 database: variable name `DB`, database `henrygichunge-db` (the existing database)

## Secrets and variables (set in the Pages project, never in this repository)
Secrets: ADMIN_EMAIL, ADMIN_PASSWORD_HASH, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY,
CLOUDINARY_API_SECRET, TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY.
Plain variables: ENVIRONMENT=production. Optional: SITE_URL, CSP_MODE.

## Turnstile
Add the Pages hostname to the widget's hostname list, or the contact form's spam check fails.

## How requests are handled
`dist/_worker.js` (built from `pages/_worker.ts`) takes every request:
- `/assets/*` goes to the static file service
- `/api/*` goes to the Hono API
- page addresses get SEO tags, security headers and a CSP, then the app shell
- unknown addresses get a 404 status with the shell

`build:pages:routes` also writes `dist/_routes.json`, so static files skip the Worker.
Check it with: curl -sI https://<address>/assets/<file>  (no X-Served-By header means it skipped the Worker).

## Checks
    node scripts/security-check.mjs https://<pages-address>
    node scripts/compare-sites.mjs https://<worker-address> https://<pages-address>

## Rollback
The Worker keeps running untouched. To undo, stop using the Pages address and delete the Pages project.