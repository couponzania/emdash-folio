// The cards block's rules: up to six cards; each needs a name and its text.
import { rowsOf, text } from "../shared/fields.ts";

export const MAX_CARDS = 6;

export interface CardsData {
	title: string;
	cards: Array<{ title: string; text: string }>;
}

export function cardsData(node: Record<string, unknown>): CardsData {
	const cards = rowsOf(node.cards)
		.map((r) => ({ title: text(r.title), text: text(r.text) }))
		.filter((c) => c.title !== "" && c.text !== "")
		.slice(0, MAX_CARDS);
	return { title: text(node.title), cards };
}
