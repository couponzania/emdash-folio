export interface FolioOptions {
	/**
	 * Link prefixes that lead to a paid or affiliate destination, e.g. ["/go/", "https://"].
	 * A Folio button whose link starts with one gets rel="sponsored nofollow noopener noreferrer".
	 * Default: none.
	 */
	paidLinks?: string[];
	/** Your site or publication's name, shown under each chart and in its citation. Default: none. */
	brandName?: string;
	/**
	 * The "Cite this chart" text, with {brand}, {title} and {url} filled in; false removes it.
	 * Default: '{brand}, "{title}", {url}'.
	 */
	citation?: string | false;
	/** Number the charts on a page: Figure 1, Figure 2. Default: true. */
	figureNumbers?: boolean;
	/**
	 * Which source links under charts and metric cards are shown as links: "any", only your "own"
	 * pages, or "none". A source without a link is still named. Default: "any".
	 */
	sourceLinks?: "any" | "own" | "none";
}

export interface ResolvedFolioOptions {
	paidLinks: string[];
	brandName: string;
	/** "" for the default text. */
	citation: string | false;
	figureNumbers: boolean;
	sourceLinks: "any" | "own" | "none";
}

export interface FolioDescriptor {
	id: string;
	version: string;
	format: "native";
	entrypoint: string;
	componentsEntry: string;
	options: ResolvedFolioOptions;
}

export declare const FOLIO_PLUGIN_ID: string;
export declare const FOLIO_VERSION: string;
export declare function folioPlugin(options?: FolioOptions): FolioDescriptor;
export declare function normalizeOptions(options: unknown): ResolvedFolioOptions;
export default folioPlugin;
