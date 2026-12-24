// The checklist block as the editor sees it: a kind, an optional title and the items.
import type { PortableTextBlockConfig } from "emdash";

import { MARKS } from "../shared/editor.ts";

export const CHECKLIST_TYPE = "folioChecklist";

export const checklistBlock: PortableTextBlockConfig = {
	type: CHECKLIST_TYPE,
	label: "Checklist",
	description: "Things to do or check, or mistakes to avoid",
	category: "Folio",
	fields: [
		{
			type: "select",
			action_id: "kind",
			initial_value: "do",
			label: "Kind",
			options: [
				{ label: "To do: green ticks", value: "do" },
				{ label: "To avoid: red crosses", value: "avoid" },
			],
		},
		{ type: "text_input", action_id: "title", label: "Title (optional)", placeholder: "Before you publish" },
		{ type: "text_input", action_id: "items", label: `Items, one per line; ${MARKS}`, multiline: true, placeholder: "Check every link.\nAdd a source to each chart." },
	],
};
