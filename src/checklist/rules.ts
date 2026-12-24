// The checklist block's rules: things to do or to avoid, one per line. An unknown kind is a list
// of things to do.
import { lines, text } from "../shared/fields.ts";

export const MAX_CHECKLIST_ITEMS = 20;

export interface ChecklistData {
	kind: "do" | "avoid";
	title: string;
	items: string[];
}

export function checklistData(node: Record<string, unknown>): ChecklistData {
	return { kind: text(node.kind) === "avoid" ? "avoid" : "do", title: text(node.title), items: lines(node.items, MAX_CHECKLIST_ITEMS) };
}
