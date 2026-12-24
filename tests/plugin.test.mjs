import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

import { calloutBlock } from "../src/callout/block.ts";
import { chartBlock } from "../src/chart/block.ts";
import { checklistBlock } from "../src/checklist/block.ts";
import { snapshotBlock } from "../src/review-snapshot/block.ts";
import { FOLIO_PLUGIN_ID, FOLIO_VERSION, folioPlugin, normalizeOptions } from "../src/plugin.js";
import { citationText, DEFAULT_CITATION } from "../src/chart/citation.ts";
import { sourceHref } from "../src/shared/links.ts";
import { folioOptions, setFolioOptions } from "../src/shared/options.ts";

const DEFAULTS = { paidLinks: [], brandName: "", citation: "", figureNumbers: true, sourceLinks: "any" };
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

test("version: package.json, FOLIO_VERSION and the changelog agree", () => {
	assert.equal(FOLIO_VERSION, pkg.version);
	assert.match(readFileSync(new URL("../CHANGELOG.md", import.meta.url), "utf8"), new RegExp(`^## ${pkg.version.replaceAll(".", "\\.")} `, "m"));
});

test("folioPlugin: a native descriptor that points at the package's own entries", () => {
	const d = folioPlugin({ paidLinks: ["/go/"] });
	assert.deepEqual(d, {
		id: FOLIO_PLUGIN_ID,
		version: pkg.version,
		format: "native",
		entrypoint: "emdash-folio",
		componentsEntry: "emdash-folio/blocks",
		options: { ...DEFAULTS, paidLinks: ["/go/"] },
	});
	assert.ok(pkg.exports["."] && pkg.exports["./blocks"], "the descriptor's entries are exported");
	assert.deepEqual(folioPlugin().options, DEFAULTS);
});

test("normalizeOptions: keeps only non-empty string prefixes, trimmed", () => {
	assert.deepEqual(normalizeOptions({ paidLinks: [" /go/ ", "", 3, null, "https://"] }), { ...DEFAULTS, paidLinks: ["/go/", "https://"] });
	assert.deepEqual(normalizeOptions(null), DEFAULTS);
	assert.deepEqual(normalizeOptions({ paidLinks: "/go/" }), DEFAULTS);
});

test("normalizeOptions: the chart options, each back to its default when it doesn't fit", () => {
	const set = { paidLinks: [], brandName: "Example Journal", citation: "{title}, {url}", figureNumbers: false, sourceLinks: "own" };
	assert.deepEqual(normalizeOptions(set), set);
	assert.equal(normalizeOptions({ citation: false }).citation, false);
	assert.deepEqual(normalizeOptions({ brandName: 5, citation: true, figureNumbers: "no", sourceLinks: "some" }), DEFAULTS);
});

test("sourceHref: any safe link, only the site's own pages, or none", () => {
	const site = new URL("https://www.journal.example/");
	const href = (v, policy) => sourceHref(v, policy, site);
	assert.equal(href("https://other.example/x", "any"), "https://other.example/x");
	assert.equal(href("javascript:alert(1)", "any"), "");
	assert.equal(href("https://other.example/x", "own"), "");
	assert.equal(href("https://journal.example.evil.example/", "own"), "");
	assert.equal(href("https://journal.example/x", "own"), "https://journal.example/x");
	assert.equal(href("/reports/1", "own"), "/reports/1");
	assert.equal(href("/reports/1", "none"), "");
});

test("citationText: fills the template; without a brand its place closes up", () => {
	const parts = { brand: "Example Journal", title: "Members", url: "https://journal.example/a" };
	assert.equal(citationText(DEFAULT_CITATION, parts), 'Example Journal, "Members", https://journal.example/a');
	assert.equal(citationText(DEFAULT_CITATION, { ...parts, brand: "" }), '"Members", https://journal.example/a');
	assert.equal(citationText("{title} ({brand}). {url}", { ...parts, title: "{url}" }), "{url} (Example Journal). https://journal.example/a");
});

test("site options: none until createPlugin sets them, then what the descriptor passed", async () => {
	setFolioOptions(undefined);
	assert.deepEqual(folioOptions(), DEFAULTS);
	setFolioOptions({ paidLinks: ["/go/"] });
	assert.deepEqual(folioOptions(), { ...DEFAULTS, paidLinks: ["/go/"] });
	setFolioOptions({});
});

test("styles: only --folio-* variables, no host site's token names", () => {
	const dir = new URL("../src/styles/", import.meta.url);
	for (const f of readdirSync(dir).filter((n) => n.endsWith(".css"))) {
		const css = readFileSync(new URL(f, dir), "utf8");
		const foreign = [...css.matchAll(/var\(\s*(--[a-z0-9-]+)/gi)].map((m) => m[1]).filter((v) => !v.startsWith("--folio-"));
		assert.deepEqual(foreign, [], `${f} reads ${foreign.join(", ")}`);
	}
});

test("editor forms: every dropdown starts on the choice a blank one is drawn as", () => {
	const starts = [calloutBlock, chartBlock, checklistBlock, snapshotBlock].flatMap((block) =>
		block.fields.filter((f) => f.type === "select").map((f) => {
			assert.ok(f.options.some((o) => o.value === f.initial_value), `${block.label}: ${f.action_id}`);
			return [block.label, f.action_id, f.initial_value];
		}),
	);
	assert.deepEqual(starts, [
		["Callout", "kind", "tip"],
		["Chart", "kind", "bar"],
		["Chart", "stackMode", "total"],
		["Chart", "highlight", "last"],
		["Checklist", "kind", "do"],
		["Review snapshot", "itemType", "Organization"],
	]);
});
