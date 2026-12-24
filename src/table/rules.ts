// The table block's rules: the pasted grid checked for shape. The first row is the header, the
// first column names each row. At most 5 columns (4 is the house limit; 5 only for short cells)
// and 50 rows, so a table never needs sideways scrolling.
import { parseGrid } from "../shared/grid.ts";
import { text } from "../shared/fields.ts";
import { plainInline } from "../shared/inline.ts";

export const MAX_TABLE_COLUMNS = 5;
export const MAX_TABLE_ROWS = 50;

export interface TableModel {
	ok: true;
	head: string[];
	rows: Array<{ name: string; cells: string[] }>;
	/** Index into head of the highlighted column, or -1. Never the first column. */
	pick: number;
	caption: string;
}

export function tableModel(node: Record<string, unknown>): TableModel | { ok: false; reason: string } {
	const grid = parseGrid(text(node.data));
	if (grid.length < 2) return { ok: false, reason: "it needs a header row and at least one row" };
	const width = grid[0].length;
	if (width < 2) return { ok: false, reason: "it needs at least 2 columns" };
	if (width > MAX_TABLE_COLUMNS) return { ok: false, reason: `it has ${width} columns; the most is ${MAX_TABLE_COLUMNS}` };
	if (grid.length - 1 > MAX_TABLE_ROWS) return { ok: false, reason: `it has ${grid.length - 1} rows; the most is ${MAX_TABLE_ROWS}` };
	const head = grid[0];
	const rows = grid.slice(1).map((r) => ({ name: r[0] ?? "", cells: head.slice(1).map((_, i) => r[i + 1] ?? "") }));
	const wanted = text(node.pick).toLowerCase();
	const pick = wanted === "" ? -1 : head.findIndex((h, i) => i > 0 && h.toLowerCase() === wanted);
	return { ok: true, head, rows, pick, caption: text(node.caption) };
}

/** About how many characters fit across a phone's table, with cells wrapping once. */
const PHONE_TABLE_CHARS = 38;
/** The longest words side by side, which can't wrap, on the narrowest phone (320px). */
const PHONE_WORD_CHARS = 27;
const PHONE_COLUMNS = 3;
/** With 2 columns the second may wrap freely, as long as the first leaves it room. */
const PHONE_NAME_CHARS = 14;
/** A cell longer than this holds a sentence. */
const LONG_CELL = 60;

type Rows = TableModel["rows"];

/** Whether a table still reads as a table on a phone: few columns, and no cell past two lines. */
export function fitsPhone(head: string[], rows: Rows): boolean {
	if (head.length > PHONE_COLUMNS) return false;
	const columns = head.map((h, i) => [h, ...rows.map((r) => (i === 0 ? r.name : r.cells[i - 1]))].map(plainInline));
	const words = columns.map((cells) => Math.max(...cells.flatMap((c) => c.split(/\s+/).map((w) => w.length))));
	const need = columns.map((cells, i) => Math.max(words[i], ...cells.map((c) => Math.ceil(c.length / 2))));
	const total = (list: number[]) => list.reduce((a, b) => a + b, 0);
	if (total(words) > PHONE_WORD_CHARS) return false;
	return total(need) <= PHONE_TABLE_CHARS || (head.length === 2 && need[0] <= PHONE_NAME_CHARS);
}

/**
 * How a table is laid out where it is narrow: "fit" stays a table; the rest are a card per row,
 * with values beside their column's name ("cards"), under it when there are sentences ("long"),
 * or without it when there is only one ("pair").
 */
export function narrowLayout(head: string[], rows: Rows): "fit" | "cards" | "long" | "pair" {
	if (fitsPhone(head, rows)) return "fit";
	if (head.length === 2) return "pair";
	return rows.some((r) => r.cells.some((c) => plainInline(c).length > LONG_CELL)) ? "long" : "cards";
}
