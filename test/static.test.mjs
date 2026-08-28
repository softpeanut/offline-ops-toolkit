import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { scanLanding } from "../scripts/privacy-scan.mjs";

const page = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
const robots = readFileSync(new URL("../robots.txt", import.meta.url), "utf8");
const sitemap = readFileSync(new URL("../sitemap.xml", import.meta.url), "utf8");

const productNames = [
  "CSV Preflight Pro",
  "MarketPack Pro",
  "DetailCut Pro",
  "Release Proof Kit",
  "ScopeSeal Pro",
];

test("landing presents exactly the five completed components", () => {
  const productCards = [...page.matchAll(/<article\b[^>]*\bdata-product=["'][^"']+["']/gi)];
  assert.equal(productCards.length, 5);

  for (const name of productNames) {
    assert.match(page, new RegExp(name.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }

  assert.equal(new Set(productNames).size, 5);
  assert.equal((page.match(/Completed component/g) ?? []).length, 5);
});

test("availability is a status, not a collection or order control", () => {
  assert.match(page, /<p class="cta-status">Checkout isn’t live yet\.<\/p>/);
  assert.match(page, /There is no waitlist, email field, or contact form\./);
  assert.doesNotMatch(page, /<(?:button|form|input|textarea|select)\b/i);
});

test("page states narrow, factual privacy boundaries", () => {
  assert.match(page, /The page is HTML and CSS\. It executes no JavaScript\./);
  assert.match(page, /These statements cover this landing page, not the five product packages\./);
  assert.match(page, /host’s ordinary request logging is outside this codebase/);
  assert.doesNotMatch(page, /<script\b/i);
});

test("README documents standalone use and verification", () => {
  assert.match(readme, /Open `index\.html` directly in a browser/);
  assert.match(readme, /npm test/);
  assert.match(readme, /node --test/);
  assert.match(readme, /npm run scan:privacy/);
  assert.match(readme, /Those boundaries describe this landing page only/);
});

test("static privacy scan finds no prohibited runtime path", () => {
  assert.deepEqual(scanLanding(), []);
});

test("discovery files point only to the canonical public landing", () => {
  const canonical = "https://softpeanut.github.io/offline-ops-toolkit/";
  assert.match(robots, new RegExp(`${canonical}sitemap\\.xml`.replaceAll("/", "\\/")));
  assert.match(sitemap, new RegExp(canonical.replaceAll("/", "\\/")));
  assert.equal((sitemap.match(/<url>/g) ?? []).length, 1);
});
