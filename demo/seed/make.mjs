// Writes seed.json: the demo's content model and pages. The sample blocks are the ones Folio's own
// tests draw (tests/fixtures/site), so a block added there shows up here too.
import { readdirSync, writeFileSync } from "node:fs";

import { calendar, samples } from "../../tests/fixtures/site/src/blocks.ts";
import { kinds } from "../../tests/fixtures/site/src/charts.ts";

let count = 0;
const key = () => `demo${String(++count).padStart(4, "0")}`;
const words = (style, text) => ({ _type: "block", _key: key(), style, markDefs: [], children: [{ _type: "span", _key: key(), text, marks: [] }] });

/** Each block type's name in the editor, from the block definitions. */
const src = new URL("../../src/", import.meta.url);
const files = readdirSync(src, { recursive: true }).filter((f) => f.endsWith("block.ts"));
const definitions = (await Promise.all(files.map((f) => import(new URL(f.replaceAll("\\", "/"), src))))).flatMap(Object.values);
const names = new Map(definitions.filter((d) => d?.type && d.label).map((d) => [d.type, d.label]));

/** The nodes in order, with the block's name as a heading before the first of each type. */
function withHeadings(nodes) {
	return nodes.flatMap((node, i) => [...(node._type === nodes[i - 1]?._type ? [] : [words("h2", names.get(node._type))]), { ...node, _key: key() }]);
}

const page = (slug, title, intro, blocks) => ({ id: slug, slug, status: "published", data: { title, content: [words("normal", intro), ...blocks] } });

const seed = {
	$schema: "https://emdashcms.com/seed.schema.json",
	version: "1",
	meta: { name: "Folio demo", description: "Every Folio block, with sample content", author: "Folio" },
	settings: { title: "Folio demo", tagline: "Every Folio block in a small EmDash site" },
	collections: [
		{
			slug: "pages",
			label: "Pages",
			labelSingular: "Page",
			urlPattern: "/{slug}",
			supports: ["drafts", "revisions", "preview"],
			fields: [
				{ slug: "title", label: "Title", type: "string", required: true },
				{ slug: "content", label: "Content", type: "portableText" },
			],
		},
	],
	content: {
		pages: [
			page("blocks", "Every block", "Each block below was filled in with fields in the editor. The figures and names are made up.", withHeadings([...samples, calendar, kinds.find((n) => n.kind === "column")])),
			page("charts", "Every chart type", "All of these are one block, Chart, with a different chart type. The figures are made up.", kinds.map((node) => ({ ...node, _key: key() }))),
		],
	},
};

writeFileSync(new URL("seed.json", import.meta.url), `${JSON.stringify(seed, null, "\t")}\n`);
