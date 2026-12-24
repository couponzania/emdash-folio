// A block's source line: a name, linked when the site's rule for source links allows it.
import { safeHref, text } from "./fields.ts";

export interface Source {
	name: string;
	href?: string;
}

export type LinkRule = (v: unknown) => string;

/** `linkOf` returns "" for a link that isn't shown: the source is then named without one. */
export function sourceOf(node: Record<string, unknown>, linkOf: LinkRule = safeHref): { source?: Source } {
	const name = text(node.sourceName);
	const href = linkOf(node.sourceLink);
	return name ? { source: { name, ...(href ? { href } : {}) } } : {};
}
