import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { ServiceRegistry, getModernService } from "../src/config/service-registry.ts";
import { serviceCategories } from "../src/config/services.ts";
import { getSeoPage, seoPages, seoProtectionPolicy } from "../src/config/seo.ts";
import { siteConfig } from "../src/config/site.ts";
import { plannedRoutes } from "../src/config/navigation.ts";
import { getPublishedDesignRoutes, identifyDesignRoute, resolveDesignHref } from "../src/lib/design-collection/routes.ts";
import { createPageMetadata } from "../src/lib/seo.ts";

const fixture = JSON.parse(readFileSync(new URL("./fixtures/design-collection-contract.json", import.meta.url), "utf8"));
const identity = ({ slug, serviceId, path }) => ({ slug, serviceId, path });

test("/modern renders the approved English slogan immediately after the HomeHero title", () => {
  const page = readFileSync(new URL("../src/app/(modern)/modern/page.tsx", import.meta.url), "utf8");
  assert.match(page, /^import \{\s*HomeHero\s*\} from "@\/components\/sections\/home-hero";/m);
  assert.match(page, /export default function HomePage\(\)\s*\{\s*return\s*\(\s*<>\s*<HomeHero\s*\/>/);

  const hero = readFileSync(new URL("../src/components/sections/home-hero.tsx", import.meta.url), "utf8");
  const section = hero.match(/<Section aria-labelledby="home-title"[^>]*>([\s\S]*?)<\/Section>/);
  assert.ok(section, "HomeHero must have a section labelled by home-title");
  const slogans = [...section[1].matchAll(/<h1 id="home-title"[^>]*>[\s\S]*?<\/h1>\s*<p lang="en"[^>]*>([^<]*)<\/p>/g)];
  assert.deepEqual(slogans.map(match => match[1].trim()), ["Explore Possibilities. Create Digital Value."]);
  assert.doesNotMatch(section[1], /Digital Solutions\. Beyond Possibilities\./);
});

test("Modern homepage explains the contact page destination", () => {
  const hero = readFileSync(new URL("../src/components/sections/home-hero.tsx", import.meta.url), "utf8");
  assert.ok(hero.includes("前往聯絡頁，整理您的專案需求。"));
  assert.ok(!hero.includes("inquiryAction.description"));
});

test("SRV-001-REGISTRY: exactly five approved Modern service paths retain their original ServiceIds", () => {
  assert.equal(fixture.modernServiceRoutes.length, 5);
  assert.deepEqual(ServiceRegistry.map(identity), fixture.modernServiceRoutes.map(identity));
  for (const key of ["slug", "serviceId", "path"]) {
    assert.equal(new Set(ServiceRegistry.map(service => service[key])).size, 5, `${key} must be a one-to-one mapping`);
  }
  assert.deepEqual(ServiceRegistry.map(({ serviceId }) => serviceId), serviceCategories.map(({ id }) => id));
  for (const service of ServiceRegistry) {
    const approved = fixture.modernServiceRoutes.find(({ slug }) => slug === service.slug);
    assert.equal(getModernService(service.slug), service);
    assert.equal(service.path, `/services/${service.slug}`);
    assert.equal(service.title, approved.serviceTitle);
    assert.equal(service.description, approved.description);
  }
});

test("SRV-001-LOOKUP: unknown, old category names and malformed service slugs do not resolve", () => {
  for (const slug of ["", "unknown-service", "website-development", "java-enterprise", "ai-automation", "Web-Design", "/services/web-design", "web-design/", "../web-design", "web-design?service=java", "web-design#overview"]) {
    assert.equal(getModernService(slug), undefined, `Unexpected service lookup for ${JSON.stringify(slug)}`);
  }
});

test("SRV-001-CONTENT: details retain sourced capabilities and do not invent approved featured cases", () => {
  const pinnedCommits = {
    "xk2022/xk-website": "bc05cce8d4a5aa35c66cd66ebf1a408002846242",
    "xk2022/xplore-kaleidoscope": "d8accb21f8e1be1f6ce88c7c1c5cc6c8a3e06d11",
  };
  for (const service of ServiceRegistry) {
    const original = serviceCategories.find(({ id }) => id === service.serviceId);
    assert.ok(original, `${service.slug} must retain a known ServiceId`);
    assert.deepEqual(service.items, original.items);
    assert.deepEqual(service.technologies, original.technologies);
    assert.deepEqual(service.featuredCases, [], `${service.slug} has no approved featured cases`);
    for (const key of ["title", "englishTitle", "summary", "description"]) assert.ok(service[key].trim(), `${service.slug} requires ${key}`);
    assert.ok(service.scenarios.length > 0 && service.scenarios.every(value => value.trim()));
    assert.ok(service.faqs.length > 0 && service.faqs.every(({ question, answer }) => question.trim() && answer.trim()));
    assert.ok(service.sourceRefs.length > 0, `${service.slug} requires pinned source references`);
    assert.ok(service.sourceRefs.some(({ repository, path, section }) => repository === "xk2022/xk-website" && path === "frontend/src/config/services.ts" && section.includes(service.serviceId)));
    for (const source of service.sourceRefs) {
      assert.ok(Object.hasOwn(pinnedCommits, source.repository), `${service.slug} references an unreviewed repository`);
      assert.equal(source.commit, pinnedCommits[source.repository], `${service.slug} source commit must match the reviewed repository version`);
      assert.match(source.blobSha, /^[a-f0-9]{40}$/);
      assert.ok(source.path.trim() && !source.path.startsWith("/") && !source.path.split("/").includes(".."));
      assert.ok(source.section.trim());
    }
  }
});

test("SRV-001-SEO: Privacy and the approved five Modern pages extend the existing 38 public URLs", () => {
  assert.equal(fixture.publishedPaths.length, 38);
  const expectedPaths = ["/privacy", ...fixture.publishedPaths, ...fixture.modernServiceRoutes.map(({ path }) => path)].sort();
  assert.equal(new Set(expectedPaths).size, 44);
  const publicPaths = seoPages.filter(({ availability }) => availability === "public").map(({ path }) => path).sort();
  assert.deepEqual(publicPaths, expectedPaths);
  assert.equal(new Set(seoPages.map(({ path }) => path)).size, seoPages.length);
  for (const { path, title, description } of fixture.modernServiceRoutes) {
    assert.deepEqual(getSeoPage(path), { path, title, description, availability: "public" });
    for (const styleId of ["heritage", "luxury"]) {
      assert.ok(!seoPages.some(page => page.path === `/design-collection/${styleId}${path}`));
    }
  }
});

test("SRV-001-METADATA: all five service details remain self-canonical and protected from indexing", () => {
  assert.deepEqual(seoProtectionPolicy, { mode: "protected", publishSitemap: false });
  for (const { path, title, description } of fixture.modernServiceRoutes) {
    const metadata = createPageMetadata(getSeoPage(path), siteConfig);
    const expectedUrl = new URL(path, siteConfig.url).href;
    assert.deepEqual(metadata.title, { absolute: title });
    assert.equal(metadata.description, description);
    assert.deepEqual(metadata.robots, { index: false, follow: false });
    assert.deepEqual(metadata.alternates, { canonical: expectedUrl });
    assert.equal(metadata.openGraph.url, expectedUrl);
    assert.deepEqual(metadata.twitter, { card: "summary", title, description });
  }
});

test("SRV-001-COMPATIBILITY: the common 37-route collection keeps its existing service anchors", () => {
  const published = getPublishedDesignRoutes();
  assert.equal(published.length, 37);
  assert.deepEqual(published.map(({ presentationPath }) => presentationPath).sort(), fixture.publishedPaths.filter(path => path !== fixture.gatewayPath).sort());
  for (const styleId of ["modern", "heritage", "luxury"]) {
    assert.equal(published.filter(route => route.styleId === styleId).length, 12);
    const servicePath = fixture[`${styleId}Routes`].find(({ pageKey }) => pageKey === "services").path;
    for (const { id } of serviceCategories) {
      assert.ok(fixture.semanticAnchors.services.includes(id));
      assert.equal(resolveDesignHref({ pageKey: "services", styleId, hash: id }), `${servicePath}#${id}`);
    }
  }
  for (const { path } of fixture.modernServiceRoutes) {
    assert.equal(plannedRoutes.filter((route) => route.path === path).length, 1);
    assert.equal(plannedRoutes.find((route) => route.path === path)?.status, "implemented");
    assert.equal(identifyDesignRoute(path), null);
    for (const styleId of ["heritage", "luxury"]) assert.equal(identifyDesignRoute(`/design-collection/${styleId}${path}`), null);
  }
  for (const path of ["/services/website-development", "/services/java-enterprise", "/services/maintenance"]) {
    assert.equal(plannedRoutes.find((route) => route.path === path)?.status, "planned");
    assert.ok(!seoPages.some((page) => page.path === path));
  }
});
