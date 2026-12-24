// The quote block's rules: the words exactly as typed (no marks read), and who said them.
import { text } from "../shared/fields.ts";

export interface QuoteData {
	text: string;
	name: string;
	context: string;
	/** Without a name it isn't a quote. */
	show: boolean;
}

export function quoteData(node: Record<string, unknown>): QuoteData {
	const words = text(node.text);
	const name = text(node.name);
	return { text: words, name, context: text(node.context), show: words !== "" && name !== "" };
}
