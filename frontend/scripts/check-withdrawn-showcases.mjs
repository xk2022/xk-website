import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { lstatSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { unescape as decodePercent } from "node:querystring";
import { parseArgs } from "node:util";
import html from "next/dist/compiled/node-html-parser/index.js";

export const withdrawnBrandIds = ["march-tangbao", "hongjia-birdnest", "yupinyuan-bento", "honest-diecut"];
export const withdrawnSlugs = [
  "honest", "march-tangbao", "hongjia-birdnest", "yupinyuan-bento", "hongjia-brand",
  "yuan-guang-pcb", "consulting-chengce", "longtong-logistics", "guanghai-software",
  "taiyang-logistics", "qingyun-packaging", "esan-interior", "little-me-inventory",
  "little-me-owner-demo", "shengfengyang", "rui-cafe", "little-me-shop",
  "xk-shop-m1-r1-shop", "xk-shop-m1-r1-admin",
];
const aliases = [
  "Honest Diecut", "Honest Die-cut", "honest-diecut", "Hong Neng",
  "March Tangbao", "March Handmade Soup Dumplings", "Hongjia Birdnest", "Hong Jia Bird Nest",
  "honbird.xplorekaleidoscope.com", "Yupinyuan Bento", "Hongjia Brand", "Yuan Guang PCB",
  "Chengce", "Longtong Logistics", "Guanghai Software", "Taiyang Logistics",
  "Qingyun Packaging", "Esan Interior", "Little Me", "little-me", "Rui Cafe", "Rui Café",
];
const english = new RegExp("(?<![a-z0-9])(?:" + [...aliases, ...withdrawnSlugs]
  .map(name => name.replaceAll(".", "\\.").replaceAll(" ", "\\s+")).join("|") + ")(?![a-z0-9])", "i");
const chinese = /宏能|三月|宏家|御品[園园]|元[廣广]|澄策|隆通|[廣广]海|太[陽阳](?:國際|国际)?物流|青[雲云]|一森|[昇升][豐丰][陽阳]|[蕋蕊]咖啡|小[個个]子衣[櫥橱]/;
const images = new Set([
  "d8faae99080de0e96b328ac25a912aca905b3c98ba6530d1247a52399dd6599d",
  "d0fb9954b370e56198c968f1588bfa8735b004cddbad32efd5e9d6c4af53972b",
  "35e208c44a01509a3b5ac1c3790c674768d22e11cfc0a9acccafe8a1a5edd95a",
  "a2d14149618b6bba1357ab6eaf8e2b79fb4e89b2fcfa3476abc56e6ac6ee1efb",
]);

const hub = "https://showcase.xplorekaleidoscope.com/";
export const allowedUrls = new Set([
  "", "templates/carpentry/", "templates/qiangang-windows/", "templates/truck-transport/",
  "products/rotaract/", "products/logistics/", "labs/apparel-store/",
].map(path => hub + path));

function decode(text, percent = true) {
  // Nested JSON in RSC or HTML may escape the same URL more than once.
  for (let i = 0; i < 5; i++) {
    const previous = text;
    if (text.includes("&")) text = new html.TextNode(text).text;
    text = text.replace(/\\+(?:u\{([\da-f]{1,6})\}|u([\da-f]{4})|x([\da-f]{2}))/gi, (raw, braced, fixed, byte) => {
      const value = parseInt(braced ?? fixed ?? byte, 16);
      return value <= 0x10ffff ? String.fromCodePoint(value) : raw;
    }).replace(/\\+\//g, "/");
    if (percent) text = text.replace(/(?:%[\da-f]{2})+/gi, decodePercent);
    if (text === previous) break;
  }
  return text;
}

export function inspectFile(path, bytes) {
  const sha = createHash("sha256").update(bytes).digest("hex");
  if (images.has(sha)) throw new Error(path + ": withdrawn image " + sha);
  const urls = new Set();
  for (const source of [path, bytes.toString("utf8")]) {
    const text = decode(source);
    const match = chinese.exec(text) ?? english.exec(text.replace(/\bhonest (?:quote-by-scope|preview alternative|quote)\b/gi, value => " ".repeat(value.length)));
    if (match) throw new Error(path + ": withdrawn " + text.slice(match.index, match.index + 50));

    // Check literal paths too: decoding an encoded path must not promote it into the allowlist.
    const variants = source.includes("%") ? [decode(source, false), text] : [text];
    for (const variant of variants) {
      // A bare origin also occurs in privacy copy and origin checks. Its GET path is "/".
      for (const [raw] of variant.matchAll(/(?:[a-z][\w+.-]{0,20}:)?\/\/(?:[^\s/"'<>\\@]+@)?showcase\.xplorekaleidoscope\.com[^\s"'<>\\`)]*/gi)) {
        const url = raw === hub.slice(0, -1) ? hub : raw;
        if (!allowedUrls.has(url)) throw new Error(path + ": unapproved Showcase URL " + raw);
        urls.add(url);
      }
    }
  }
  return urls;
}

const frontend = fileURLToPath(new URL("../", import.meta.url));

function* sourceFiles(path, expectDirectory) {
  const absolute = join(frontend, path);
  const stat = lstatSync(absolute);
  if (expectDirectory) {
    assert.ok(stat.isDirectory(), path + ": expected source directory");
    for (const entry of readdirSync(absolute, { withFileTypes: true })) {
      yield* sourceFiles(path + "/" + entry.name, entry.isDirectory());
    }
  } else {
    assert.ok(stat.isFile(), path + ": expected regular source file");
    yield [path, readFileSync(absolute)];
  }
}

function* sourceEntries() {
  yield* sourceFiles("src", true);
  yield* sourceFiles("public", true);
  yield* sourceFiles("next.config.ts", false);
}

export function checkSource(entries = sourceEntries()) {
  for (const [path, bytes] of entries) inspectFile(path, bytes);
}

export function checkRobots(path, text) {
  const tags = html.parse(text).querySelectorAll('meta[name="robots"]');
  assert.equal(tags.length, 1, path + ": missing or duplicate robots metadata");
  const tokens = tags[0].getAttribute("content").toLowerCase().split(/[,\s]+/);
  assert.ok(tokens.includes("noindex") && tokens.includes("nofollow") &&
    !tokens.includes("index") && !tokens.includes("follow"), path + ": expected noindex, nofollow");
}

export async function checkNetwork(urls, get = fetch) {
  for (const url of new Set(urls)) {
    try {
      const response = await get(url, { method: "GET", redirect: "manual", signal: AbortSignal.timeout(15000) });
      await response.body?.cancel();
      assert.equal(response.status, 200, "HTTP " + response.status);
      assert.ok(!response.redirected && response.url === url, "unexpected redirect");
      if (get === fetch) console.log("HTTP 200", url);
    } catch (error) {
      throw new Error(url + ": " + error.message, { cause: error });
    }
  }
}

// Only create copies in memory. Never write the fixtures into a build or public/.
export function checkInjections(page) {
  const path = "copy/index.html";
  inspectFile(path, page);
  const samples = [
    ...withdrawnSlugs, "三月手工湯包", "宏能興業", "宏家燕窩",
    ...withdrawnBrandIds.map(id => id + ".webp"),
    "&#x5b8f;&#x80fd;", "\\u5b8f\\u80fd", encodeURIComponent("宏能"), hub + "unknown/",
  ];
  for (const sample of samples) {
    const copy = Buffer.concat([page, Buffer.from('<img alt="' + sample + '">')]);
    assert.throws(() => inspectFile(path, copy), error => error.message.includes(decode(sample)), sample);
  }
  inspectFile(path, page);
  return samples.length;
}

function* files(root) {
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const path = root + "/" + entry.name;
    if (path === ".next/cache") continue;
    if (entry.isDirectory()) yield* files(path);
    else yield path;
  }
}

export function checkBuild(mode) {
  assert.ok(["normal", "pages"].includes(mode), "Specify --mode normal or --mode pages");
  const normal = mode === "normal";
  const root = normal ? ".next/server/app" : "out";
  const home = root + "/index.html";
  const logo = (normal ? "public" : "out") + "/brand/source/xk-logo-white.svg";
  const urls = new Set();
  let pages = 0;
  let count = 0;
  let foundLogo = false;
  const page = readFileSync(home);
  const probes = checkInjections(page);
  assert.ok(page.equals(readFileSync(home)), "Real HTML changed during probes");

  for (const directory of normal ? [".next", "public"] : ["out"]) {
    for (const path of files(directory)) {
      const bytes = readFileSync(path);
      for (const url of inspectFile(path, bytes)) urls.add(url);
      if (path === logo && bytes.length) foundLogo = true;
      if (path.startsWith(root + "/") && path.endsWith(".html") &&
        !/\/(?:404|_not-found|_global-error)(?:\/index)?\.html$/.test(path)) {
        checkRobots(path, bytes.toString("utf8"));
        pages++;
      }
      count++;
    }
  }
  assert.ok(foundLogo, "Missing " + logo);
  assert.ok(pages > 0, "No protected pages");
  assert.ok(urls.size > 0, "No Showcase links");
  console.log(mode, { probes, files: count, pages, urls: [...urls] });
  return urls;
}

if (import.meta.main) {
  const { values } = parseArgs({ options: { mode: { type: "string" }, network: { type: "boolean" } } });
  const urls = checkBuild(values.mode);
  if (values.network) await checkNetwork(urls);
}
