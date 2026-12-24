import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "astro";

import { CHART_KINDS } from "../src/chart/rules.ts";
import { kinds, variants } from "./fixtures/charts/src/charts.ts";

// A real Astro build of a page with every chart kind, kept outside the repository.
const out = mkdtempSync(join(tmpdir(), "folio-charts-"));
const page = (path) => readFileSync(join(out, path, "index.html"), "utf8").replaceAll("&quot;", '"');
const count = (html, pattern) => [...html.matchAll(pattern)].length;

before(async () => {
	await build({
		root: fileURLToPath(new URL("./fixtures/charts/", import.meta.url)),
		configFile: false,
		site: "https://journal.example",
		outDir: out,
		cacheDir: join(out, ".cache"),
		logLevel: "error",
		devToolbar: { enabled: false },
	});
});
after(() => rmSync(out, { recursive: true, force: true }));

test("every chart kind has a sample, and every sample is drawn", () => {
	assert.deepEqual(new Set(kinds.map((k) => k.kind)), new Set(CHART_KINDS));
	assert.equal(count(page(""), /<figure /g), kinds.length);
	assert.equal(count(page("variants"), /<figure /g), variants.length);
	assert.doesNotMatch(page(""), /Chart not shown/);
	assert.match(page("variants"), /Chart not shown: Row 1: "lots" in B is not a number\./);
	assert.doesNotMatch(page("") + page("variants"), /NaN|undefined|Infinity/);
});

test("each chart carries its number, title, key figure, finding, data table, citation and source", () => {
	const html = page("");
	for (const part of ["num", "title", "figure", "finding", "scroll", "cite", "source"]) assert.equal(count(html, new RegExp(`class="folio-chart__${part}"`, "g")), kinds.length, part);
	assert.match(html, /44\.1%/);
	assert.match(html, /"How readers find new articles", https:\/\/journal\.example\//);
	assert.match(html, /<a href="https:\/\/example\.com\/data" rel="noopener">/);
	assert.doesNotMatch(html, /folio-chart__brand/);
});

test("no client script, and nothing hidden from screen readers is a keyboard stop", () => {
	const html = page("") + page("variants");
	assert.doesNotMatch(html, /<script/);
	assert.doesNotMatch(html, /tabindex="0"/);
});

test("site options: brand name, own links only, no numbers and no citation", () => {
	const brand = page("options/brand");
	assert.match(brand, /class="folio-chart__brand"[^>]*>Example Journal</);
	assert.match(brand, /Example Journal, /);
	assert.doesNotMatch(brand, /href="https:\/\/example\.com/);
	assert.match(brand, /Sample data/);
	const plain = page("options/plain");
	assert.doesNotMatch(plain, /folio-chart__num"|folio-chart__cite"/);
});

test("styles: every class the charts use is styled, and each class styled is used", () => {
	const html = page("") + page("variants") + page("options/brand");
	const used = new Set([...html.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)).filter((c) => /^folio-/.test(c)));
	const dir = new URL("../src/styles/", import.meta.url);
	const css = readdirSync(dir)
		.filter((f) => /^charts/.test(f))
		.map((f) => readFileSync(new URL(f, dir), "utf8"))
		.join("\n");
	const styled = new Set([...css.matchAll(/\.(folio-[\w-]+)/g)].map((m) => m[1]));
	// Named for a site's own styles, or styled in folio.css with the tables' notice.
	const hooks = (c) => /^folio-chart--/.test(c) || ["folio-chart__head", "folio-chart__error", "folio-cols", "folio-combo"].includes(c);
	assert.deepEqual([...used].filter((c) => !styled.has(c) && !hooks(c)), []);
	assert.deepEqual([...styled].filter((c) => !used.has(c)), []);
});
