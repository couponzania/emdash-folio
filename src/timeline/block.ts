// The timeline block as the editor sees it: an optional title and the events in order.
import type { PortableTextBlockConfig } from "emdash";

import { MARKS, sourceFields } from "../shared/editor.ts";

export const TIMELINE_TYPE = "folioTimeline";

export const timelineBlock: PortableTextBlockConfig = {
	type: TIMELINE_TYPE,
	label: "Timeline",
	description: "Dated events in order",
	category: "Folio",
	fields: [
		{ type: "text_input", action_id: "title", label: "Title (optional)", placeholder: "How the sale grew" },
		{
			type: "repeater",
			action_id: "events",
			label: "Events, in the order to show",
			item_label: "Event",
			min_items: 2,
			fields: [
				{ type: "text_input", action_id: "date", label: "When", placeholder: "Nov 2025" },
				{ type: "text_input", action_id: "title", label: "What happened (or leave it out and use More)", placeholder: "Biggest Black Friday yet" },
				{ type: "text_input", action_id: "text", label: `More (optional); ${MARKS}`, multiline: true, placeholder: "Deals ran for ten days instead of four." },
			],
		},
		{ type: "text_input", action_id: "caption", label: "Note under the timeline (optional)", multiline: true, placeholder: "Dates in local time." },
		...sourceFields,
	],
};
