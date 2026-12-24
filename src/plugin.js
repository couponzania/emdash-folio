// Folio's plugin descriptor, for a site's astro.config.mjs:
//
//   import { folioPlugin } from "emdash-folio/plugin";
//   emdash({ plugins: [folioPlugin({ paidLinks: ["/go/"] })] })
//
// Plain JavaScript on purpose: the Astro config runs in Node, which does not strip types from
// files inside node_modules. Types are in plugin.d.ts.

export const FOLIO_PLUGIN_ID = "folio";
export const FOLIO_VERSION = "0.9.0";

/**
 * The EmDash plugin descriptor for Folio (native format).
 * @param {import("./plugin.d.ts").FolioOptions} [options]
 * @returns {import("./plugin.d.ts").FolioDescriptor}
 */
export function folioPlugin(options = {}) {
	return {
		id: FOLIO_PLUGIN_ID,
		version: FOLIO_VERSION,
		format: "native",
		entrypoint: "emdash-folio",
		componentsEntry: "emdash-folio/blocks",
		options: normalizeOptions(options),
	};
}

/**
 * Options as plain JSON (EmDash serialises them into the build): each one checked, and anything
 * that doesn't fit replaced by its default.
 * @param {unknown} options
 * @returns {import("./plugin.d.ts").ResolvedFolioOptions}
 */
export function normalizeOptions(options) {
	const raw = /** @type {Record<string, unknown>} */ (options && typeof options === "object" ? options : {});
	const paidLinks = Array.isArray(raw.paidLinks) ? raw.paidLinks.filter((p) => typeof p === "string" && p.trim() !== "").map((p) => p.trim()) : [];
	return {
		paidLinks,
		brandName: typeof raw.brandName === "string" ? raw.brandName.trim() : "",
		citation: raw.citation === false ? false : typeof raw.citation === "string" ? raw.citation.trim() : "",
		figureNumbers: raw.figureNumbers !== false,
		sourceLinks: raw.sourceLinks === "own" || raw.sourceLinks === "none" ? raw.sourceLinks : "any",
	};
}

export default folioPlugin;
