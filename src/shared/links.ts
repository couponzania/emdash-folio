// Which source links a site shows (the `sourceLinks` option). Buttons are not affected.
import { safeHref } from "./fields.ts";

export type SourceLinks = "any" | "own" | "none";

const bareHost = (host: string) => host.toLowerCase().replace(/^www\./, "");

/**
 * A source's link under the site's policy: "any" safe link, only the site's "own" pages (a path,
 * a place on the page, or a full address on `siteUrl`'s host), or "none". "" means no link: the
 * source is still named.
 */
export function sourceHref(v: unknown, policy: SourceLinks, siteUrl: URL): string {
	const href = safeHref(v);
	if (href === "" || policy === "none") return "";
	if (policy === "any" || !/^https?:/i.test(href)) return href;
	return URL.canParse(href) && bareHost(new URL(href).host) === bareHost(siteUrl.host) ? href : "";
}
