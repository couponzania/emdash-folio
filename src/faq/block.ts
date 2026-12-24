// The FAQ block as the editor sees it: questions with their answers.
import type { PortableTextBlockConfig } from "emdash";

import { MARKS } from "../shared/editor.ts";

export const FAQ_TYPE = "folioFaq";

export const faqBlock: PortableTextBlockConfig = {
	type: FAQ_TYPE,
	label: "FAQ",
	description: "Questions that open to their answers; can also make the page's FAQPage markup",
	category: "Folio",
	fields: [
		{ type: "text_input", action_id: "title", label: "Title (optional)", placeholder: "Common questions" },
		{
			type: "repeater",
			action_id: "items",
			label: "Questions",
			item_label: "Question",
			min_items: 1,
			fields: [
				{ type: "text_input", action_id: "question", label: "Question", placeholder: "Can I change plans later?" },
				{ type: "text_input", action_id: "answer", label: `Answer; a blank line starts a new paragraph; ${MARKS}`, multiline: true, placeholder: "Yes. The new price applies from your next bill." },
			],
		},
	],
};
