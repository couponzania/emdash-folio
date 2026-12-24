// The chart block's rules: read the pasted data, check it against the chosen chart, and lay out
// each kind: bars as HTML rows, a line as a stretched SVG plot with HTML labels, a donut as SVG
// arcs. All positions come from fixed formulas, so they can be tested.
import { safeHref, text } from "../shared/fields.ts";
import { parseGrid } from "../shared/grid.ts";
import type { AxisLabel } from "./sizing.ts";
import { axisLabels, edge } from "./sizing.ts";

export const CHART_KINDS = ["bar", "line", "donut", "share", "column", "stacked", "area", "compare", "scatter", "histogram", "heatmap", "funnel", "waterfall", "combo"] as const;
export type ChartKind = (typeof CHART_KINDS)[number];

export const MAX_ROWS = 500;
export const MAX_DONUT_SLICES = 6;
export const MAX_BAR_SERIES = 4;
export const MAX_LINE_SERIES = 6;
export const MAX_X_LABELS = 8;
/** A line whose lowest value is above this share of its highest gets an axis that doesn't start at zero. */
export const LINE_ZERO_RATIO = 0.4;

export type Cell = string | number | null;
export type ChartRow = Record<string, Cell>;

export interface ChartSpec {
	ok: true;
	kind: ChartKind;
	rows: ChartRow[];
	x: string;
	y: string;
	series?: string;
	title: string;
	/** The finding in one sentence: shown beside the key figure, and the chart's accessible name. */
	alt: string;
	/** The key figure printed large above the chart ("30.4%"), or "". */
	figure: string;
	caption: string;
	source?: { name: string; href?: string };
	yUnit: string;
	/** Stacked bars only: "share" draws every bar as 100%; otherwise bars keep their totals. */
	stackMode: "total" | "share";
	/** Columns only: which column is lit. "last" (the latest period), "max" (the highest), or "none". */
	highlight: "last" | "max" | "none";
	/** Bars plus a line: the line's column and unit. */
	y2?: string;
	y2Unit: string;
	/** Scatter: the unit of the x values. */
	xUnit: string;
	/** Histogram: how many bins (2 to 30), or null to choose. */
	bins: number | null;
	/** Waterfall: the label of the closing total bar. */
	totalLabel: string;
}

export interface ChartError {
	ok: false;
	reason: string;
}

/** A table pasted as CSV, from a spreadsheet (tabs) or with semicolons. The first row names the columns. */
export function parseTable(input: string): { columns: string[]; rows: Array<Record<string, string>> } {
	const filled = parseGrid(input);
	if (filled.length === 0) return { columns: [], rows: [] };
	const columns = filled[0];
	return { columns, rows: filled.slice(1).map((r) => Object.fromEntries(columns.map((c, i) => [c, r[i] ?? ""]))) };
}

/** A number as people paste it: "1,234.5", "$44.95", "₹20,000", "29.8%". Null for anything else. */
export function toNumber(input: string): number | null {
	const s = input.trim().replace(/^[$₹€£¥]\s*/, "").replace(/%$/, "").replace(/,/g, "").trim();
	return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : null;
}

export const fail = (reason: string): ChartError => ({ ok: false, reason });

const NUMBER_RE = /^-?\d+(\.\d+)?$/;

/**
 * Reads and checks the block's fields. Never throws: a problem comes back as a reason. `linkOf`
 * is the site's rule for source links; "" leaves the source named without one.
 */
export function chartSpec(node: Record<string, unknown>, linkOf: (v: unknown) => string = safeHref): ChartSpec | ChartError {
	const kind = text(node.kind) || "bar";
	if (!(CHART_KINDS as readonly string[]).includes(kind)) return fail(`Unknown chart type "${kind}".`);
	const alt = text(node.description);
	if (alt === "") return fail("The chart needs a description: one sentence saying what it shows.");

	const table = parseTable(typeof node.data === "string" ? node.data : "");
	if (table.rows.length === 0) return fail("The chart has no data rows.");
	if (table.rows.length > MAX_ROWS) return fail(`Too many rows: ${table.rows.length} (at most ${MAX_ROWS}).`);
	const column = (given: string) => table.columns.find((c) => c.toLowerCase() === given.toLowerCase());

	const xName = text(node.x);
	const yName = text(node.y);
	const seriesName = text(node.series);
	const y2Name = text(node.y2);
	// A histogram counts one column of values; it has no label column.
	const needsX = kind !== "histogram";
	if (needsX && xName === "") return fail("Name the column along the x axis.");
	if (yName === "") return fail("Name the column of values.");
	const y = column(yName);
	if (!y) return fail(`No column named "${yName}" in the data.`);
	const x = xName ? column(xName) : y;
	if (!x) return fail(`No column named "${xName}" in the data.`);
	const series = seriesName ? column(seriesName) : undefined;
	if (seriesName && !series) return fail(`No column named "${seriesName}" in the data.`);
	let y2: string | undefined;
	if (kind === "combo") {
		if (y2Name === "") return fail("Bars plus a line need the line's column too.");
		y2 = column(y2Name);
		if (!y2) return fail(`No column named "${y2Name}" in the data.`);
	}

	const overTime = kind === "line";
	const allNumericX = table.rows.every((r) => NUMBER_RE.test(r[x]));
	if (kind === "scatter" && !table.rows.every((r) => toNumber(r[x]) !== null)) return fail(`A scatter needs numbers in ${x}.`);
	const numericX = (overTime || kind === "area") && allNumericX;
	const rows: ChartRow[] = [];
	for (const [i, r] of table.rows.entries()) {
		const raw = r[y];
		let value: number | null = null;
		if (raw === "") {
			if (!overTime && kind !== "heatmap") return fail(`Row ${i + 1}: ${y} is empty.`);
		} else {
			value = toNumber(raw);
			if (value === null) return fail(`Row ${i + 1}: "${raw}" in ${y} is not a number.`);
		}
		const xValue: Cell = kind === "scatter" ? toNumber(r[x]) : numericX ? Number(r[x]) : r[x];
		const row: ChartRow = { [x]: xValue, ...(series ? { [series]: r[series] } : {}), [y]: value };
		if (y2) {
			const v2 = toNumber(r[y2]);
			if (v2 === null) return fail(`Row ${i + 1}: "${r[y2]}" in ${y2} is not a number.`);
			row[y2] = v2;
		}
		rows.push(row);
	}

	const sourceName = text(node.sourceName);
	const sourceHref = linkOf(node.sourceLink);
	const highlight = text(node.highlight);
	const binsRaw = /^\d+$/.test(text(node.bins)) ? Number(text(node.bins)) : null;
	return {
		ok: true,
		kind: kind as ChartKind,
		rows,
		x,
		y,
		...(series ? { series } : {}),
		...(y2 ? { y2 } : {}),
		title: text(node.title),
		alt,
		figure: text(node.figure),
		caption: text(node.caption),
		...(sourceName ? { source: { name: sourceName, ...(sourceHref ? { href: sourceHref } : {}) } } : {}),
		yUnit: text(node.yUnit),
		y2Unit: text(node.y2Unit),
		xUnit: text(node.xUnit),
		bins: binsRaw !== null && binsRaw >= 2 && binsRaw <= 30 ? binsRaw : null,
		totalLabel: text(node.totalLabel) || "Total",
		stackMode: text(node.stackMode) === "share" ? "share" : "total",
		highlight: highlight === "max" || highlight === "none" ? highlight : "last",
	};
}

export interface DonutSlice {
	label: string;
	value: number;
	percent: string;
	slot: number;
	path: string;
}

export interface DonutModel {
	ok: true;
	total: number;
	slices: DonutSlice[];
	top: DonutSlice;
}

// The donut's fixed geometry in a 200 by 200 view box.
const CX = 100;
const CY = 100;
const R_OUT = 80;
const R_IN = 50;

const num = (n: number) => {
	const r = Math.round(n * 100) / 100;
	return String(Object.is(r, -0) ? 0 : r);
};

/** A point at `turn` (0 to 1, clockwise from 12 o'clock) on a circle of radius r. */
function at(turn: number, r: number): string {
	const a = turn * 2 * Math.PI;
	return `${num(CX + r * Math.sin(a))} ${num(CY - r * Math.cos(a))}`;
}

function arcPath(from: number, to: number): string {
	if (to - from >= 1) {
		// A full ring: two half circles out, two back in, filled even-odd.
		return `M ${at(0, R_OUT)} A ${R_OUT} ${R_OUT} 0 1 1 ${at(0.5, R_OUT)} A ${R_OUT} ${R_OUT} 0 1 1 ${at(0, R_OUT)} M ${at(0, R_IN)} A ${R_IN} ${R_IN} 0 1 0 ${at(0.5, R_IN)} A ${R_IN} ${R_IN} 0 1 0 ${at(0, R_IN)} Z`;
	}
	const large = to - from > 0.5 ? 1 : 0;
	return `M ${at(from, R_OUT)} A ${R_OUT} ${R_OUT} 0 ${large} 1 ${at(to, R_OUT)} L ${at(to, R_IN)} A ${R_IN} ${R_IN} 0 ${large} 0 ${at(from, R_IN)} Z`;
}

export function percentText(share: number): string {
	const n = share >= 10 ? Math.round(share) : Math.round(share * 10) / 10;
	return `${n}%`;
}

/** A donut from a checked spec: one slice per row, in the author's order, palette slots 1 to 6. */
export function donutModel(spec: ChartSpec): DonutModel | ChartError {
	if (spec.rows.length > MAX_DONUT_SLICES) return fail("A donut reads badly past six slices; use a bar chart.");
	const values = spec.rows.map((r) => Number(r[spec.y] ?? 0));
	if (values.some((v) => v < 0)) return fail("A donut can't show negative values.");
	const total = values.reduce((s, v) => s + v, 0);
	if (total <= 0) return fail("The values add up to zero.");
	let start = 0;
	const slices = spec.rows.map((r, i) => {
		const turn = values[i] / total;
		const slice = { label: String(r[spec.x] ?? ""), value: values[i], percent: percentText(turn * 100), slot: i + 1, path: arcPath(start, start + turn) };
		start += turn;
		return slice;
	});
	const top = slices.reduce((a, b) => (b.value > a.value ? b : a));
	return { ok: true, total, slices, top };
}

const CURRENCY = new Set(["$", "₹", "€", "£", "¥"]);
export const isWordUnit = (unit: string) => unit !== "" && unit !== "%" && !CURRENCY.has(unit);

export const seriesNames = (spec: ChartSpec) => (spec.series ? [...new Set(spec.rows.map((r) => String(r[spec.series as string])))] : []);

/** A value for display: thousands separators, at most two decimals, and the unit where people put it. */
export function formatValue(n: number, unit: string): string {
	const s = n.toLocaleString("en-US", { maximumFractionDigits: 2 });
	if (unit === "") return s;
	if (unit === "%") return `${s}%`;
	if (CURRENCY.has(unit)) return n < 0 ? `-${unit}${s.slice(1)}` : `${unit}${s}`;
	return `${s} ${unit}`;
}

export const round = (n: number, places = 2) => {
	const f = 10 ** places;
	const r = Math.round(n * f) / f;
	return Object.is(r, -0) ? 0 : r;
};

/** Axis ticks on round steps (1, 2, 2.5, 5 times a power of ten) from at or below min to at or above max. */
export function niceTicks(min: number, max: number): number[] {
	if (min === max) return [min, min + 1];
	const rough = (max - min) / 5;
	const mag = 10 ** Math.floor(Math.log10(rough));
	const norm = rough / mag;
	const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag;
	const lo = Math.floor(min / step + 1e-9) * step;
	const hi = Math.ceil(max / step - 1e-9) * step;
	const ticks: number[] = [];
	for (let i = 0; lo + i * step <= hi + step / 1e6; i++) ticks.push(round(lo + i * step, 10));
	return ticks;
}

export interface LegendItem {
	name: string;
	slot: number;
	/** Before and after: the earlier muted, the later in the accent colour. */
	tone?: "past" | "lit";
}

export type Tick = { value: number; label: string; percent: number };

export interface BarModel {
	ok: true;
	legend: LegendItem[];
	rows: Array<{ label: string; bars: Array<{ series: string; slot: number; value: number; percent: number; text: string; left?: number; width?: number }> }>;
	/** Only when a value is below zero: where zero sits, in percent of the track. */
	zero?: number;
}

/**
 * One scale for a set of bars. From zero up, the largest value fills the track; with any value
 * below zero, every bar runs from a zero line instead, and gets a `left` and `width`.
 */
export function barScale(values: number[]) {
	const max = Math.max(0, ...values);
	const min = Math.min(0, ...values);
	const range = max - min;
	const zero = min < 0 ? round((-min / range) * 100) : undefined;
	const span = (v: number) => {
		const percent = max > 0 ? round((Math.max(0, v) / max) * 100) : 0;
		if (zero === undefined) return { percent };
		const width = round((Math.abs(v) / range) * 100);
		return { percent, left: v < 0 ? round(zero - width) : zero, width };
	};
	return { span, ...(zero === undefined ? {} : { zero }) };
}

/** Horizontal bars: one row per category in the author's order, a bar per series inside it. */
export function barModel(spec: ChartSpec): BarModel | ChartError {
	const names = seriesNames(spec);
	if (names.length > MAX_BAR_SERIES) return fail(`Too many series for bars: ${names.length} (at most ${MAX_BAR_SERIES}).`);
	const { span, ...zero } = barScale(spec.rows.map((r) => Number(r[spec.y])));
	const labels = [...new Set(spec.rows.map((r) => String(r[spec.x])))];
	const rows = labels.map((label) => ({
		label,
		bars: spec.rows
			.filter((r) => String(r[spec.x]) === label)
			.map((r) => {
				const series = spec.series ? String(r[spec.series]) : "";
				const value = Number(r[spec.y]);
				return { series, slot: spec.series ? names.indexOf(series) + 1 : 1, value, text: formatValue(value, spec.yUnit), ...span(value) };
			}),
	}));
	return { ok: true, legend: names.map((name, i) => ({ name, slot: i + 1 })), rows, ...zero };
}

export interface PlotPoint {
	left: number;
	top: number;
	text: string;
	label: string;
}

/** One stop along the bottom for hover or tap: a tooltip with every series' value there. */
export interface Hit {
	left: number;
	top: number;
	tip: string;
	edge?: "start" | "end";
	dots: Array<{ slot: number; top: number }>;
}

/** The hover stops of a line or area chart, left to right. */
export function plotHits(series: Array<{ name: string; slot: number; points: PlotPoint[] }>): Hit[] {
	const lefts = [...new Set(series.flatMap((s) => s.points.map((p) => p.left)))].sort((a, b) => a - b);
	return lefts.map((left) => {
		const here = series.flatMap((s) => s.points.filter((p) => p.left === left).map((p) => ({ ...p, name: s.name, slot: s.slot })));
		const label = here[0].label;
		const tip = here.length === 1 && here[0].name === "" ? `${label}: ${here[0].text}` : [label, ...here.map((p) => `${p.name}: ${p.text}`)].join("\n");
		return { left, top: Math.min(...here.map((p) => p.top)), tip, edge: edge(left), dots: here.map(({ slot, top }) => ({ slot, top })) };
	});
}

export interface LineModel {
	ok: true;
	legend: LegendItem[];
	/** A word unit ("billion") named once above the axis; "" when ticks carry the unit themselves. */
	unitNote: string;
	/** True when zero is on the axis, so a light wash between a single line and zero reads honestly. */
	fromZero: boolean;
	/** Where zero sits, in plot units from the top (only meaningful with `fromZero`). */
	zeroAt: number;
	yTicks: Tick[];
	xLabels: AxisLabel[];
	series: Array<{ name: string; slot: number; segments: string[]; points: PlotPoint[] }>;
	hits: Hit[];
	/** A single line's latest value, printed at its end. */
	end?: PlotPoint;
}

/**
 * A line chart on a 1000 by 1000 plot that the page stretches to its box (so text never scales):
 * `segments` are polyline points in plot units, split at gaps; tick, label and point positions
 * are percentages for HTML placed over it. Numbers on x are spread by value, text evenly.
 */
export function lineModel(spec: ChartSpec): LineModel | ChartError {
	const xs: Cell[] = [...new Set(spec.rows.map((r) => r[spec.x]))];
	if (xs.length < 2) return fail("A line needs at least two points along the x axis.");
	const names = spec.series ? seriesNames(spec) : [""];
	if (names.length > MAX_LINE_SERIES) return fail(`Too many lines: ${names.length} (at most ${MAX_LINE_SERIES}).`);

	const numeric = xs.every((x) => typeof x === "number");
	const [xMin, xMax] = numeric ? [Math.min(...(xs as number[])), Math.max(...(xs as number[]))] : [0, xs.length - 1];
	const pos = (x: Cell) => (numeric ? ((x as number) - xMin) / (xMax - xMin) : xs.indexOf(x) / (xs.length - 1));

	const values = spec.rows.map((r) => r[spec.y]).filter((v): v is number => typeof v === "number");
	if (values.length === 0) return fail("The chart has no values to draw.");
	const lowest = Math.min(...values);
	const highest = Math.max(...values);
	const fromZero = lowest <= highest * LINE_ZERO_RATIO || lowest <= 0;
	// Off zero, leave a fifth of the range below the lowest point so the line never sits on the axis.
	const ticks = niceTicks(fromZero ? Math.min(0, lowest) : lowest - (highest - lowest) * 0.2, highest);
	const yLo = ticks[0];
	const yHi = ticks[ticks.length - 1];
	const down = (v: number) => (yHi - v) / (yHi - yLo);

	const step = xs.length > MAX_X_LABELS ? Math.ceil((xs.length - 1) / (MAX_X_LABELS - 1)) : 1;
	const picked = xs.filter((_, i) => i % step === 0);
	if (picked[picked.length - 1] !== xs[xs.length - 1]) picked[picked.length - 1] = xs[xs.length - 1];

	const series = names.map((name, i) => {
		const rows = spec.rows.filter((r) => !spec.series || String(r[spec.series]) === name);
		const segments: string[] = [];
		const points: PlotPoint[] = [];
		let current: string[] = [];
		for (const r of rows) {
			const v = r[spec.y];
			if (typeof v !== "number") {
				if (current.length) segments.push(current.join(" "));
				current = [];
				continue;
			}
			const p = pos(r[spec.x]);
			current.push(`${round(p * 1000)},${round(down(v) * 1000)}`);
			points.push({ left: round(p * 100), top: round(down(v) * 100), text: formatValue(v, spec.yUnit), label: String(r[spec.x]) });
		}
		if (current.length) segments.push(current.join(" "));
		return { name, slot: i + 1, segments, points };
	});
	const end = spec.series ? undefined : series[0].points.reduce((a, b) => (b.left >= a.left ? b : a));

	const wordUnit = isWordUnit(spec.yUnit);
	return {
		ok: true,
		legend: spec.series ? names.map((name, i) => ({ name, slot: i + 1 })) : [],
		unitNote: wordUnit ? spec.yUnit : "",
		fromZero,
		zeroAt: round(down(0) * 1000),
		yTicks: ticks.map((value) => ({ value, label: formatValue(value, wordUnit ? "" : spec.yUnit), percent: round(down(value) * 100) })),
		xLabels: axisLabels(picked.map((x) => ({ label: String(x), percent: round(pos(x) * 100) }))),
		series,
		hits: plotHits(series),
		...(end ? { end } : {}),
	};
}
