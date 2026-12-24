// The cards block as the editor sees it: an optional title and 2 to 6 cards.
import type { PortableTextBlockConfig } from "emdash";

import { MARKS } from "../shared/editor.ts";

export const CARDS_TYPE = "folioCards";

export const cardsBlock: PortableTextBlockConfig = {
	type: CARDS_TYPE,
	label: "Cards",
	description: "2 to 6 things of one kind side by side: brands, options, situations",
	category: "Folio",
	fields: [
		{ type: "text_input", action_id: "title", label: "Title (optional)", placeholder: "Three plans to know" },
		{
			type: "repeater",
			action_id: "cards",
			label: "Cards",
			item_label: "Card",
			min_items: 2,
			fields: [
				{ type: "text_input", action_id: "title", label: `Name; ${MARKS}`, placeholder: "[Starter](/plans/starter)" },
				{ type: "text_input", action_id: "text", label: `Text; ${MARKS}`, multiline: true, placeholder: "One site and email support. Enough for a first blog." },
			],
		},
	],
};
