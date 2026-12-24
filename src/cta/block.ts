// The call to action block as the editor sees it: a title, a line of text and 1 to 3 buttons.
import type { PortableTextBlockConfig } from "emdash";

import { MARKS } from "../shared/editor.ts";

export const CTA_TYPE = "folioCta";

export const ctaBlock: PortableTextBlockConfig = {
	type: CTA_TYPE,
	label: "Call to action",
	description: "The reader's next step, with 1 to 3 buttons",
	category: "Folio",
	fields: [
		{ type: "text_input", action_id: "eyebrow", label: "Small line above (optional)", placeholder: "Before you go" },
		{ type: "text_input", action_id: "title", label: "Title", placeholder: "Get the next issue" },
		{ type: "text_input", action_id: "text", label: `Text (optional); ${MARKS}`, multiline: true, placeholder: "One email a week, with everything new." },
		{
			type: "repeater",
			action_id: "buttons",
			label: "Buttons (1 to 3)",
			item_label: "Button",
			min_items: 1,
			fields: [
				{ type: "text_input", action_id: "label", label: "Words", placeholder: "Subscribe" },
				{ type: "text_input", action_id: "link", label: "Link", placeholder: "/newsletter" },
			],
		},
		{ type: "text_input", action_id: "note", label: "Small line below (optional)", placeholder: "Unsubscribe at any time" },
	],
};
