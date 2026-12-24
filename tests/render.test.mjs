import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "astro";

import { CHART_KINDS } from "../src/chart/rules.ts";
import { samples } from "./fixtures/site/src/blocks.ts";
import { kinds, variants } from "./fixtures/site/src/charts.ts";

// A real Astro build of pages with every chart kind and every block, kept outside the repository.
const out = mkdtempSync(join(tmpdir(), "folio-charts-"));
const page = (path) => readFileSync(join(out, path, "index.html"), "utf8").replaceAll("&quot;", '"');
const count = (html, pattern) => [...html.matchAll(pattern)].length;

before(async () => {
	await build({
		root: fileURLToPath(new URL("./fixtures/site/", import.meta.url)),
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

test("every block has a sample, and every sample is drawn", () => {
	const drawn = new Set([...readFileSync(new URL("../src/blocks.ts", import.meta.url), "utf8").matchAll(/^\t\[(\w+)_TYPE\]/gm)].map((m) => m[1]));
	const elsewhere = 2; // the chart has its own pages; the sale calendar's table is drawn after the samples
	assert.equal(new Set(samples.map((n) => n._type)).size, drawn.size - elsewhere);
	const roots = (html) => count(html, /<(?:section|aside|figure) class="folio /g);
	assert.equal(roots(page("blocks")), samples.length + 1);
	assert.equal(roots(page("empty")), 0, "a block without what it needs shows nothing");
	const all = page("blocks") + page("awkward");
	assert.doesNotMatch(all, /NaN|undefined|Infinity|<script/);
	assert.match(page("awkward"), /Table not shown: it needs at least 2 columns/);
});

test("text marks become bold and links; unsafe links and tags stay as text", () => {
	assert.match(page("blocks"), /<strong>most growing sites<\/strong>/);
	assert.match(page("blocks"), /<a href="\/guides\/move">support will do it<\/a>/);
	assert.doesNotMatch(page("awkward"), /href="javascript|<script/);
	assert.match(page("awkward"), /\[bad\]\(javascript:alert\(1\)\)/);
});

test("a button under a paid prefix is marked as a paid link; the others aren't", () => {
	assert.match(page("awkward"), /href="\/go\/shop" rel="sponsored nofollow noopener noreferrer"/);
	assert.match(page("blocks"), /href="\/go\/example-host" rel="sponsored nofollow noopener noreferrer"/);
	assert.match(page("blocks"), /<a class="folio-btn" href="\/newsletter">/);
});

const classesIn = (html) => new Set([...html.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)).filter((c) => /^folio-/.test(c)));
const stylesOf = (pattern) => {
	const dir = new URL("../src/styles/", import.meta.url);
	const css = readdirSync(dir)
		.filter((f) => pattern.test(f))
		.map((f) => readFileSync(new URL(f, dir), "utf8"))
		.join("\n");
	return new Set([...css.matchAll(/\.(folio-[\w-]+)/g)].map((m) => m[1]));
};

test("styles: every class the charts use is styled, and each class styled is used", () => {
	const used = classesIn(page("") + page("variants") + page("options/brand"));
	const styled = stylesOf(/^charts/);
	// Named for a site's own styles, or styled in folio.css with the tables' notice.
	const hooks = (c) => /^folio-chart--/.test(c) || ["folio-chart__head", "folio-chart__error", "folio-cols", "folio-combo"].includes(c);
	assert.deepEqual([...used].filter((c) => !styled.has(c) && !hooks(c)), []);
	assert.deepEqual([...styled].filter((c) => !used.has(c)), []);
});

test("styles: the same for the other blocks", () => {
	const used = classesIn(page("blocks") + page("awkward"));
	const styled = stylesOf(/^(blocks|tables|snapshot)/);
	// Each block's own name, and the plain forms of lists and callouts, are there for a site's own styles.
	const hooks = ["pc", "choose", "audience", "metrics", "steps", "timeline", "checklist", "verdict", "salecal", "callout--tip", "marks--yes", "status--none", "chart__error"].map((c) => `folio-${c}`);
	assert.deepEqual([...used].filter((c) => !styled.has(c) && !hooks.includes(c)), []);
	// The charts' panel is only named to be left out of a rule.
	assert.deepEqual([...styled].filter((c) => !used.has(c) && c !== "folio-chart"), []);
});
