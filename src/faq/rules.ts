// The FAQ block's rules, and the FAQPage markup built from the same fields, so the page and its
// schema can't disagree. A row missing its question or its answer is left out of both.
import { rowsOf, text } from "../shared/fields.ts";
import { plainInline } from "../shared/inline.ts";

export interface FaqItem {
	question: string;
	paragraphs: string[];
}

export interface FaqData {
	title: string;
	items: FaqItem[];
}

/** An answer's paragraphs are split by a blank line. */
export function faqData(node: Record<string, unknown>): FaqData {
	const items = rowsOf(node.items)
		.map((r) => ({
			question: text(r.question),
			paragraphs: text(r.answer)
				.split(/\n\s*\n/)
				.map((p) => p.replace(/\s+/g, " ").trim())
				.filter((p) => p !== ""),
		}))
		.filter((i) => i.question !== "" && i.paragraphs.length > 0);
	return { title: text(node.title), items };
}

/**
 * The FAQPage's own part of the markup (the site adds @id, url and so on) from all of a page's
 * FAQ blocks, because a page has one FAQPage. Null without a question.
 */
export function faqPage(nodes: Array<Record<string, unknown>>) {
	const items = nodes.flatMap((n) => faqData(n).items);
	if (items.length === 0) return null;
	return {
		"@type": "FAQPage",
		mainEntity: items.map((i) => ({
			"@type": "Question",
			name: i.question,
			acceptedAnswer: { "@type": "Answer", text: i.paragraphs.map(plainInline).join(" ") },
		})),
	};
}
