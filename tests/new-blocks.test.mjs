import assert from "node:assert/strict";
import { test } from "node:test";

import { cardsData, MAX_CARDS } from "../src/cards/rules.ts";
import { checklistData } from "../src/checklist/rules.ts";
import { ctaData } from "../src/cta/rules.ts";
import { faqData, faqPage } from "../src/faq/rules.ts";
import { quoteData } from "../src/quote/rules.ts";

test("checklistData: things to do unless it says avoid", () => {
	assert.deepEqual(checklistData({ items: "- one\ntwo" }), { kind: "do", title: "", items: ["one", "two"] });
	assert.equal(checklistData({ kind: "avoid" }).kind, "avoid");
	assert.equal(checklistData({ kind: "other" }).kind, "do");
});

test("cardsData: a card needs a name and its text; at most six", () => {
	const cards = [{ title: "No text" }, { text: "No name" }, null, ...Array.from({ length: 8 }, (_, i) => ({ title: `T${i}`, text: "x" }))];
	assert.equal(cardsData({ cards }).cards.length, MAX_CARDS);
	assert.equal(cardsData({ cards }).cards[0].title, "T0");
	assert.deepEqual(cardsData({}).cards, []);
});

test("quoteData: shown only with the words and a name", () => {
	assert.deepEqual(quoteData({ text: " Hi ", name: "Sam", context: "2026" }), { text: "Hi", name: "Sam", context: "2026", show: true });
	assert.equal(quoteData({ text: "Hi" }).show, false);
	assert.equal(quoteData({ name: "Sam" }).show, false);
});

test("ctaData: needs a title and a button with words and a safe link; at most three buttons", () => {
	const ok = { label: "Go", link: "/x" };
	const d = ctaData({ title: "Next", buttons: [{ label: "Bad", link: "javascript:alert(1)" }, { label: "", link: "/y" }, ok, ok, ok, ok] });
	assert.equal(d.show, true);
	assert.deepEqual(d.buttons, Array(3).fill({ label: "Go", href: "/x" }));
	assert.equal(ctaData({ title: "Next" }).show, false);
	assert.equal(ctaData({ buttons: [ok] }).show, false);
});

test("faqData: paragraphs split by a blank line; incomplete rows left out", () => {
	const d = faqData({ items: [{ question: "Q?", answer: "One\nline.\n\n\nTwo." }, { question: "No answer" }, { answer: "No question" }] });
	assert.deepEqual(d.items, [{ question: "Q?", paragraphs: ["One line.", "Two."] }]);
});

test("faqPage: one FAQPage from all of a page's FAQ blocks, without marks; none without a question", () => {
	const a = { items: [{ question: "Q1", answer: "See **[help](/help)**.\n\nBye." }] };
	const b = { items: [{ question: "Q2", answer: "Yes" }] };
	assert.deepEqual(faqPage([a, b]), {
		"@type": "FAQPage",
		mainEntity: [
			{ "@type": "Question", name: "Q1", acceptedAnswer: { "@type": "Answer", text: "See help. Bye." } },
			{ "@type": "Question", name: "Q2", acceptedAnswer: { "@type": "Answer", text: "Yes" } },
		],
	});
	assert.equal(faqPage([]), null);
	assert.equal(faqPage([{ items: [] }]), null);
});
