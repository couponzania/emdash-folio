// The quote block as the editor sees it: the words, who said them, and where.
import type { PortableTextBlockConfig } from "emdash";

export const QUOTE_TYPE = "folioQuote";

export const quoteBlock: PortableTextBlockConfig = {
	type: QUOTE_TYPE,
	label: "Quote",
	description: "Someone's own words, with who said them and where",
	category: "Folio",
	fields: [
		{ type: "text_input", action_id: "text", label: "The words, exactly as said (type the quote marks)", multiline: true, placeholder: "\"We test every plan for a month before we recommend it.\"" },
		{ type: "text_input", action_id: "name", label: "Who said it (required)", placeholder: "Sam Lee" },
		{ type: "text_input", action_id: "context", label: "Role, place and date (optional)", placeholder: "Editor, Example Journal, March 2026" },
	],
};
