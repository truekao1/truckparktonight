// npm run check: validate city data, build the site, and check the output.
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const site = (await import(path.join(root, "src/_data/site.js"))).default;
const errors = [];
const fail = (m) => errors.push(m);
const citiesDir = path.join(root, "data/cities");
const today = new Date().toISOString().slice(0, 10);

// 1. Data rules: every listing is sourced and dated; nothing invented.
const cityFiles = fs.readdirSync(citiesDir).filter((n) => n.endsWith(".json"));
if (cityFiles.length < 1) fail("no city files in data/cities");
const cities = [];
for (const name of cityFiles) {
  let c;
  try { c = JSON.parse(fs.readFileSync(path.join(citiesDir, name), "utf8")); } catch (e) { fail(`${name}: invalid JSON (${e.message})`); continue; }
  cities.push(c);
  for (const k of ["city", "state", "stateName", "citySlug", "intro", "metaDescription", "lastUpdated", "listings"]) {
    if (!c[k]) fail(`${name}: missing ${k}`);
  }
  if (name !== `${String(c.state).toLowerCase()}-${c.citySlug}.json`) fail(`${name}: file name should be <state>-<citySlug>.json`);
  if (!Array.isArray(c.listings) || c.listings.length === 0) fail(`${name}: needs at least one listing`);
  const seen = new Set();
  for (const l of c.listings || []) {
    const id = `${name} / ${l.name}`;
    if (!l.name) fail(`${name}: listing without name`);
    if (seen.has(l.name)) fail(`${id}: duplicate listing`);
    seen.add(l.name);
    if (!Array.isArray(l.sources) || !l.sources.length) fail(`${id}: no sources`);
    for (const s of l.sources || []) if (!/^https:\/\//.test(s.url || "") || !s.label) fail(`${id}: source needs https url and label`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(l.lastChecked || "")) fail(`${id}: lastChecked must be YYYY-MM-DD`);
    else if (l.lastChecked > today) fail(`${id}: lastChecked is in the future`);
    if (!l.address && !l.locationNote) fail(`${id}: needs address or locationNote`);
  }
}

// 2. Build.
fs.rmSync(path.join(root, "dist"), { recursive: true, force: true });
execSync("npx @11ty/eleventy --quiet", { cwd: root, stdio: "inherit" });
const dist = path.join(root, "dist");

// 3. Output checks.
const prefix = new URL(site.url).pathname.replace(/\/$/, "");
const htmlFiles = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") && htmlFiles.push(p); } })(dist);
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  const rel = path.relative(dist, file);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch { fail(`${rel}: JSON-LD does not parse`); }
  }
  if (!/<link rel="canonical" href="https:\/\//.test(html)) fail(`${rel}: missing absolute canonical`);
  for (const m of html.matchAll(/href="([^"#?]+)[^"]*"/g)) {
    const href = m[1];
    if (!href.startsWith("/") || href.startsWith("//")) continue;
    if (prefix && !href.startsWith(prefix + "/")) { fail(`${rel}: internal link without path prefix: ${href}`); continue; }
    if (prefix && href.startsWith(`${prefix}${prefix}/`)) fail(`${rel}: doubled path prefix ${href}`);
    let target = path.join(dist, href.slice(prefix.length));
    if (href.endsWith("/")) target = path.join(target, "index.html");
    if (!fs.existsSync(target)) fail(`${rel}: broken internal link ${href}`);
  }
}
const sitemap = fs.readFileSync(path.join(dist, "sitemap.xml"), "utf8");
const robots = fs.readFileSync(path.join(dist, "robots.txt"), "utf8");
const expected = [`${site.url}/`, `${site.url}${site.guide.url}`, ...cities.map((c) => `${site.url}/${c.state.toLowerCase()}/${c.citySlug}/`)];
for (const loc of expected) {
  if (!sitemap.includes(`<loc>${loc}</loc>`)) fail(`sitemap.xml missing ${loc}`);
  const p = path.join(dist, loc.slice(site.url.length), "index.html");
  if (!fs.existsSync(p)) fail(`page not built: ${loc}`);
}
if (!robots.includes(`Sitemap: ${site.url}/sitemap.xml`)) fail("robots.txt missing sitemap line");
const home = fs.readFileSync(path.join(dist, "index.html"), "utf8");
if (!home.includes('"@type":"WebSite"')) fail("home page missing WebSite JSON-LD");
for (const cityData of cities) {
  const rel = `${String(cityData.state).toLowerCase()}/${cityData.citySlug}/index.html`;
  const pagePath = path.join(dist, rel);
  if (!fs.existsSync(pagePath)) {
    fail(`${rel}: city page was not built`);
    continue;
  }
  const html = fs.readFileSync(pagePath, "utf8");
  const label = `${cityData.city}, ${cityData.state}`;
  const nav = html.match(/<nav class="breadcrumbs"[\s\S]*?<\/nav>/);
  if (!nav || !nav[0].includes(label)) {
    fail(`${rel}: visible breadcrumbs must include "${label}"`);
  }
  let foundList = false;
  for (const block of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let dataLd;
    try {
      dataLd = JSON.parse(block[1]);
    } catch {
      continue;
    }
    if (dataLd && dataLd["@type"] === "BreadcrumbList") {
      foundList = true;
      const names = (dataLd.itemListElement || []).map((item) => item.name);
      const items = (dataLd.itemListElement || []).map((item) => item.item || "");
      if (!names.includes(label)) {
        fail(`${rel}: BreadcrumbList JSON-LD must include "${label}"`);
      }
      const expectedUrl = `${site.url}/${String(cityData.state).toLowerCase()}/${cityData.citySlug}/`;
      if (!items.includes(expectedUrl)) {
        fail(`${rel}: BreadcrumbList JSON-LD must point at ${expectedUrl}`);
      }
    }
  }
  if (!foundList) fail(`${rel}: missing BreadcrumbList JSON-LD`);
}

if (/Kevin|Oreggio/i.test(htmlFiles.map((f) => fs.readFileSync(f, "utf8")).join(""))) fail("owner name must not appear on the site");

if (errors.length) {
  console.error(`\n${errors.length} problem(s):`);
  errors.forEach((e) => console.error("  -", e));
  process.exit(1);
}
console.log(`OK: ${cities.length} city file(s), ${htmlFiles.length} HTML pages, links, sitemap and JSON-LD checked.`);
