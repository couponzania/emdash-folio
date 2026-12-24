// Bold text and links inside a block's text fields, typed the short way: **bold** and
// [words](/path). Anything that isn't a complete mark with a safe link stays as typed.
import { safeHref } from "./fields.ts";

export interface InlinePart {
	text: string;
	bold?: true;
	href?: string;
}

// A link's address may hold one level of brackets: /wiki/Folio_(paper).
const MARK = /\*\*(?!\s)(.+?)(?<!\s)\*\*|\[([^[\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g;

/** A field's text as plain, bold and linked parts, in order. A bold part may hold links. */
export function inlineParts(input: string, bold = false): InlinePart[] {
	const part = (text: string, href = ""): InlinePart => ({ text, ...(bold ? { bold: true as const } : {}), ...(href ? { href } : {}) });
	const parts: InlinePart[] = [];
	let last = 0;
	for (const m of input.matchAll(MARK)) {
		const href = safeHref(m[3]);
		if (m[1] === undefined && href === "") continue;
		if (m.index > last) parts.push(part(input.slice(last, m.index)));
		if (m[1] === undefined) parts.push(part(m[2], href));
		else parts.push(...inlineParts(m[1], true));
		last = m.index + m[0].length;
	}
	if (last < input.length) parts.push(part(input.slice(last)));
	return parts;
}

/** The same text with the marks taken out, for structured data and for measuring. */
export const plainInline = (input: string): string => inlineParts(input).map((p) => p.text).join("");
