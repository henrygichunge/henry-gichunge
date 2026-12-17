const args = process.argv.slice(2).map((value) => value.replace(/\/+$/, ""));
if (args.length !== 2 || !args.every((value) => /^https:\/\/[^/\s]+$/.test(value))) {
  console.error("Usage: node scripts/compare-sites.mjs https://first-address https://second-address");
  process.exit(1);
}
const [baseA, baseB] = args;

const pages = [
  "/",
  "/about",
  "/education",
  "/projects",
  "/projects/mathos",
  "/insights",
  "/cv",
  "/contact",
  "/admin/login",
  "/projects/compare-nothing-here",
];
const data = [
  "/api/projects",
  "/api/site",
  "/api/background",
  "/api/articles",
  "/api/cv",
  "/api/contact/config",
  "/api/nothing-here",
  "/api/admin/me",
  "/robots.txt",
  "/sitemap.xml",
];
const headerNames = [
  "content-type",
  "content-security-policy",
  "x-frame-options",
  "x-content-type-options",
  "referrer-policy",
  "strict-transport-security",
  "permissions-policy",
  "cross-origin-opener-policy",
  "x-robots-tag",
];

let failures = 0;

async function get(base, path) {
  try {
    const response = await fetch(base + path, { redirect: "manual" });
    return { status: response.status, headers: response.headers, text: await response.text() };
  } catch {
    return null;
  }
}

const normalise = (text, base) => text.split(base).join("<SITE>");
const clip = (value) => (value.length > 90 ? `${value.slice(0, 90)}…` : value);

function meta(html, name) {
  const match = html.match(new RegExp(`<meta\\s+(?:name|property)="${name}"\\s+content="([^"]*)"`));
  return match ? match[1] : "";
}
const title = (html) => (html.match(/<title>([\s\S]*?)<\/title>/) ?? [, ""])[1];
const canonical = (html) => (html.match(/<link rel="canonical" href="([^"]*)"/) ?? [, ""])[1];
const jsonLd = (html) => String((html.match(/application\/ld\+json/g) ?? []).length);

function finish(path, mismatches) {
  if (mismatches.length === 0) {
    console.log(`PASS  ${path}`);
  } else {
    failures += 1;
    console.log(`FAIL  ${path}`);
    for (const line of mismatches) console.log(`        ${line}`);
  }
}

function compare(mismatches, label, left, right) {
  if (left !== right) mismatches.push(`${label}: A = ${clip(left)} | B = ${clip(right)}`);
}

console.log(`A = ${baseA}\nB = ${baseB}\n`);

for (const path of pages) {
  const [a, b] = await Promise.all([get(baseA, path), get(baseB, path)]);
  const mismatches = [];
  if (!a || !b) {
    mismatches.push(`no answer from ${!a ? "A" : "B"}`);
  } else {
    compare(mismatches, "status", String(a.status), String(b.status));
    for (const name of headerNames) {
      compare(mismatches, name, a.headers.get(name) ?? "", b.headers.get(name) ?? "");
    }
    const x = normalise(a.text, baseA);
    const y = normalise(b.text, baseB);
    compare(mismatches, "title", title(x), title(y));
    compare(mismatches, "description", meta(x, "description"), meta(y, "description"));
    compare(mismatches, "og:title", meta(x, "og:title"), meta(y, "og:title"));
    compare(mismatches, "og:image", meta(x, "og:image"), meta(y, "og:image"));
    compare(mismatches, "canonical", canonical(x), canonical(y));
    compare(mismatches, "structured data blocks", jsonLd(x), jsonLd(y));
  }
  finish(path, mismatches);
}

for (const path of data) {
  const [a, b] = await Promise.all([get(baseA, path), get(baseB, path)]);
  const mismatches = [];
  if (!a || !b) {
    mismatches.push(`no answer from ${!a ? "A" : "B"}`);
  } else {
    compare(mismatches, "status", String(a.status), String(b.status));
    compare(mismatches, "content-type", a.headers.get("content-type") ?? "", b.headers.get("content-type") ?? "");
    compare(mismatches, "body", normalise(a.text, baseA), normalise(b.text, baseB));
  }
  finish(path, mismatches);
}

console.log(failures === 0 ? "\nThe two sites match." : `\n${failures} path(s) differ.`);
process.exit(failures === 0 ? 0 : 1);