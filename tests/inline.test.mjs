import assert from "node:assert/strict";
import { test } from "node:test";

import { inlineParts, plainInline } from "../src/shared/inline.ts";

test("inlineParts: bold, links, and a link inside bold", () => {
	assert.deepEqual(inlineParts("Use **Export** or [the guide](/guide)."), [{ text: "Use " }, { text: "Export", bold: true }, { text: " or " }, { text: "the guide", href: "/guide" }, { text: "." }]);
	assert.deepEqual(inlineParts("**See [this](#here) now**"), [
		{ text: "See ", bold: true },
		{ text: "this", bold: true, href: "#here" },
		{ text: " now", bold: true },
	]);
	assert.deepEqual(inlineParts("[Paper](https://example.com/wiki/Folio_(paper))"), [{ text: "Paper", href: "https://example.com/wiki/Folio_(paper)" }]);
	assert.deepEqual(inlineParts(""), []);
});

test("inlineParts: anything that isn't a complete mark with a safe link stays as typed", () => {
	for (const s of ["2 ** 3 ** 4", "array[0](x)", "[bad](javascript:alert(1))", "[x](//evil.example)", "[no link]", "**open", "****", "a * b"]) assert.deepEqual(inlineParts(s), [{ text: s }], s);
});

test("plainInline: the words without the marks", () => {
	assert.equal(plainInline("**Free** [moves](/m), [bad](x)"), "Free moves, [bad](x)");
});

test("inlineParts: long hostile input is read quickly", () => {
	const start = performance.now();
	for (const s of ["[a](".repeat(5000), "**".repeat(5000), `[a](${"(".repeat(5000)}`, `[a](${"b".repeat(20000)}`]) inlineParts(s);
	assert.ok(performance.now() - start < 1000);
});
