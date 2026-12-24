// The "Cite this chart" line, from the site's `citation` option.
export const DEFAULT_CITATION = '{brand}, "{title}", {url}';

/** Fills {brand}, {title} and {url}. Without a brand name the comma or space after it goes too. */
export function citationText(template: string, parts: { brand: string; title: string; url: string }): string {
	const source = parts.brand === "" ? template.replace(/\{brand\}[\s,.:]*/g, "") : template;
	return source.replace(/\{(brand|title|url)\}/g, (_, key: "brand" | "title" | "url") => parts[key]).trim();
}
