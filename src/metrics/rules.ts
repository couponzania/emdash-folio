// The metric cards block's rules: up to four cards that have both a number and a label, and a
// source that is shown only with a name.
import { rowsOf, text } from "../shared/fields.ts";
import { type LinkRule, type Source, sourceOf } from "../shared/source.ts";

export const MAX_METRICS = 4;

export interface Metric {
	value: string;
	label: string;
	context: string;
}

export interface MetricsData {
	cards: Metric[];
	source?: Source;
}

/** `linkOf` is the site's rule for source links. */
export function metricsData(node: Record<string, unknown>, linkOf?: LinkRule): MetricsData {
	const cards = rowsOf(node.cards)
		.map((r) => ({ value: text(r.value), label: text(r.label), context: text(r.context) }))
		.filter((c) => c.value !== "" && c.label !== "")
		.slice(0, MAX_METRICS);
	return { cards, ...sourceOf(node, linkOf) };
}

// Letters about half as wide again as a figure; and scripts whose letters are full squares.
const WIDE_LETTER = /[MWmw%@]/;
const WIDE_LETTER_WIDTH = 1.5;
const SQUARE_LETTER = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
const SQUARE_LETTER_WIDTH = 1.7;

const letterWidth = (ch: string) => (SQUARE_LETTER.test(ch) ? SQUARE_LETTER_WIDTH : WIDE_LETTER.test(ch) ? WIDE_LETTER_WIDTH : 1);

/** The longest unbroken word in a strip's figures, in average characters: the CSS sizes them all by it, so none breaks mid word. */
export function longestWord(values: string[]): number {
	const width = (word: string) => [...word].reduce((sum, ch) => sum + letterWidth(ch), 0);
	return Math.round(Math.max(1, ...values.flatMap((v) => v.split(/\s+/).map(width))) * 10) / 10;
}
