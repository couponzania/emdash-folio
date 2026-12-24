// Pieces of the editor forms that several blocks share.

/** Added to the label of a field whose text may hold the marks inline.ts reads. */
export const MARKS = "**bold** and [link](/page) work";

export const sourceFields = [
	{ type: "text_input", action_id: "sourceName", label: "Source", placeholder: "Survey of 2,000 shoppers, 2026" },
	{ type: "text_input", action_id: "sourceLink", label: "Source link (optional)", placeholder: "https://…" },
] as const;
