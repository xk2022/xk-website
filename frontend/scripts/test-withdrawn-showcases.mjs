import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mergeDesignSystemRobots } from "./merge-design-system-robots.mjs";
import test from "node:test";
import {
  allowedUrls, checkInjections, checkNetwork, checkRobots, checkSource, inspectFile, withdrawnSlugs,
} from "./check-withdrawn-showcases.mjs";

const hub = "https://showcase.xplorekaleidoscope.com/";
const page = '<meta name="robots" content="noindex, nofollow"><a href="' + hub + '">探索網站展示作品</a>';

test("clean page passes before and after 30 isolated injections including every withdrawn slug", () => {
  assert.equal(new Set(withdrawnSlugs).size, 19);
  const bytes = Buffer.from(page);
  assert.deepEqual([...inspectFile("index.html", bytes)], [hub]);
  assert.equal(checkInjections(bytes), 30);
  assert.equal(bytes.toString(), page);
});

test("paths, RSC, escaped alt text, metadata and aliases share the same checks", () => {
  for (const path of ["img/HONEST-DIECUT.webp", "assets/%E5%BE%A1%E5%93%81%E5%9C%92.svg", "legacy-showcase-little-me-shop/index.html"]) {
    assert.throws(() => inspectFile(path, ""), /withdrawn/);
  }
  for (const text of [
    '<img alt="Hong Jia Bird Nest">', "&#19977;&#26376;", "Rui Caf&eacute;", "Little&nbsp;Me",
    "Hong Neng", "HONBIRD.XPLOREKALEIDOSCOPE.COM", "小个子衣橱", "元广", "太阳国际物流",
    '{"name":"\\u5b8f\\u5bb6"}', encodeURIComponent(encodeURIComponent("蕋咖啡")),
    "honest quote-by-scope <span>honest</span>", "honest preview alternative /honest/",
  ]) assert.throws(() => inspectFile("page.rsc", text), /withdrawn/, text);
  inspectFile("honestly.js", "dishonest honestly honest quote-by-scope honest preview alternative");
});

test("only the hub and six verified detail URLs pass, including escaped RSC links", () => {
  assert.equal(allowedUrls.size, 7);
  const links = [...allowedUrls].map(url => '<a href="' + url.replaceAll("/", "\\/") + '">case</a>');
  assert.deepEqual(inspectFile("page.txt", links.join("")), allowedUrls);
  for (const href of [
    hub + "qiangang-windows/", hub + "templates/qiangang-windows/?context=1",
    hub + "templates/%71iangang-windows/", hub + "%20hidden/", hub + "#context", hub.replace("https:", ""), hub.replace("https:", "http:"),
    hub.replace("https://", "https://user@"), encodeURIComponent(hub + "unknown/"),
  ]) assert.throws(() => inspectFile("index.html", '<a href="' + href + '">case</a>'), /unapproved/);
});

test("both robots protections remain mandatory", () => {
  checkRobots("index.html", page);
  for (const invalid of ["", "noindex", "nofollow", "noindex, nofollow, index"]) {
    assert.throws(() => checkRobots("index.html", page.replace("noindex, nofollow", invalid)), /noindex/);
  }
});

test("offline GET doubles prove deduplication and fail closed on HTTP, redirects and timeouts", async () => {
  let requests = 0;
  await checkNetwork([hub, hub], async (url, options) => {
    requests++;
    assert.equal(options.method, "GET");
    assert.equal(options.redirect, "manual");
    assert.ok(options.signal instanceof AbortSignal);
    return { url, status: 200 };
  });
  assert.equal(requests, 1);
  for (const status of [301, 404, 503]) {
    await assert.rejects(checkNetwork([hub], async url => ({ url, status })), new RegExp("HTTP " + status));
  }
  await assert.rejects(checkNetwork([hub], async () => ({ url: hub + "other/", status: 200 })), /redirect/);
  await assert.rejects(checkNetwork([hub], async () => { throw new Error("timeout"); }), /timeout/);
});

test("all website sources pass the withdrawal checks", () => {
  checkSource();
});

test("withdrawn names and paths fail source inspection", () => {
  for (const value of ["三月手工湯包", "宏能興業", "宏家燕窩", "march-tangbao"]) {
    const sample = Buffer.from('export const example = "' + value + '";');
    assert.throws(() => checkSource([["src/example.ts", sample]]), /withdrawn/, value);
  }
  assert.throws(() => checkSource([["public/march-tangbao.svg", Buffer.from("<svg/>")]]), /withdrawn/);
});

test("Pages output is checked unconditionally before browser tests and artifact upload", () => {
  const workflow = readFileSync(new URL("../../.github/workflows/ci.yml", import.meta.url), "utf8");
  const job = workflow.match(/^  pages-build:\n([\s\S]*?)(?=^  \S)/m);
  assert.ok(job, "missing pages-build job");
  const steps = job[1].split(/^      - name: /m);
  const build = steps.findIndex(step => /^        run: npm run build:pages$/m.test(step));
  const upload = steps.findIndex(step => step.includes("uses: actions/upload-pages-artifact@"));
  assert.ok(build > 0 && upload > build + 1);
  assert.equal(steps[build + 1].trim(), [
    "Check published output for withdrawn showcases",
    "        run: node scripts/check-withdrawn-showcases.mjs --mode pages",
  ].join("\n"));
});

test("merge only the expected extra Next.js 404 robots tag", () => {
  const extra = '<meta name="robots" content="noindex"/>';
  const required = '<meta name="robots" content="noindex, nofollow"/>';
  const clean = "<head><title>404</title>" + required + "</head>";
  assert.equal(mergeDesignSystemRobots(clean), clean);
  for (const pair of [extra + required, required + extra]) {
    assert.equal(mergeDesignSystemRobots(clean.replace(required, pair)), clean);
  }
  for (const invalid of ["", extra, required + required, extra + extra + required,
    required + "<meta content='index' name='robots'>"]) {
    assert.throws(() => mergeDesignSystemRobots(clean.replace(required, invalid)), /robots/);
  }
});
