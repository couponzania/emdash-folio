// The call to action block's rules: a title and up to three buttons, each with words and a safe link.
import { rowsOf, safeHref, text } from "../shared/fields.ts";

export const MAX_BUTTONS = 3;

export interface CtaData {
	eyebrow: string;
	title: string;
	text: string;
	buttons: Array<{ label: string; href: string }>;
	note: string;
	show: boolean;
}

export function ctaData(node: Record<string, unknown>): CtaData {
	const title = text(node.title);
	const buttons = rowsOf(node.buttons)
		.map((r) => ({ label: text(r.label), href: safeHref(r.link) }))
		.filter((b) => b.label !== "" && b.href !== "")
		.slice(0, MAX_BUTTONS);
	return { eyebrow: text(node.eyebrow), title, text: text(node.text), buttons, note: text(node.note), show: title !== "" && buttons.length > 0 };
}
