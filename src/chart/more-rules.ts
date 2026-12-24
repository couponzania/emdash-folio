// Layout rules for vertical columns, stacked bars, stacked area, before and after, and the parts
// of one whole as a single bar. Like rules.ts, every position comes from fixed formulas
// (percentages for HTML, 1000 by 1000 plot units for SVG), so it can be tested.
import type { Cell, ChartError, ChartSpec, Hit, LegendItem, PlotPoint, Tick } from "./rules.ts";
import { barScale, fail, formatValue, isWordUnit, niceTicks, percentText, plotHits, round, seriesNames } from "./rules.ts";
import type { AxisLabel, Steps } from "./sizing.ts";
import { axisLabels, columnLines, fitsInside, isMinor, labelSteps, stackBarWidth } from "./sizing.ts";

export const MAX_COLUMNS = 12;
export const MAX_STACK_SERIES = 6;
export const MAX_AREA_SERIES = 4;

export const MAX_SHARE_PARTS = 6;
/** A part narrower than this share of its bar prints no number inside; the legend or tooltip carries it. */
export const INLINE_LABEL_MIN = 9;
/** The shortest a full stacked bar gets on a wide page, beside its name and total, in px. */
const WIDE_BAR = 300;
/** Ticks from zero up, positioned from the top (0% is the highest tick). */
export function zeroTicks(max: number, unit: string): { ticks: Tick[]; hi: number } {
	const values = niceTicks(0, max > 0 ? max : 1);
	const hi = values[values.length - 1];
	const label = isWordUnit(unit) ? "" : unit;
	return { hi, ticks: values.map((value) => ({ value, label: formatValue(value, label), percent: round(((hi - value) / hi) * 100) })) };
}

/** Whether a column hides its label and value on a phone, and on a wide page. */
export interface Minor {
	minor: boolean;
	minorWide: boolean;
}

export interface ColumnModel {
	ok: true;
	unitNote: string;
	yTicks: Tick[];
	/** One series: a column per row, the highlighted one lit. `short` leaves out a word unit, already named above the axis. */
	columns: Array<{ label: string; value: number; percent: number; text: string; short: string; lit: boolean } & Minor>;
	/** With a series column: one group per label, a column per series side by side. */
	legend: LegendItem[];
	groups: Array<{ label: string; bars: Array<{ series: string; slot: number; percent: number; text: string }> } & Minor>;
	/** Columns per kept label, and the lines the labels take, on a phone and on a wide page. */
	steps: Steps;
	lines: Steps;
}

export const MAX_COLUMN_SERIES = 4;

/**
 * Vertical columns from zero, in the author's order. One series gives one column per row; a
 * series column groups them (up to 4 side by side per label).
 */
export function columnModel(spec: ChartSpec): ColumnModel | ChartError {
	const values = spec.rows.map((r) => Number(r[spec.y]));
	if (values.some((v) => v < 0)) return fail("Columns start at zero; for values below zero use a line chart.");
	const names = seriesNames(spec);
	if (names.length > MAX_COLUMN_SERIES) return fail(`Too many series for columns: ${names.length} (at most ${MAX_COLUMN_SERIES}).`);
	const labels = [...new Set(spec.rows.map((r) => String(r[spec.x])))];
	const shown = spec.series ? labels : spec.rows.map((r) => String(r[spec.x]));
	const count = shown.length;
	if (count > MAX_COLUMNS) return fail(`Too many columns: ${count} (at most ${MAX_COLUMNS}); use a line chart.`);
	const { ticks, hi } = zeroTicks(Math.max(...values), spec.yUnit);
	const pct = (v: number) => round((v / hi) * 100);
	const texts = values.map((v) => formatValue(v, isWordUnit(spec.yUnit) ? "" : spec.yUnit));
	const steps = labelSteps(shown, spec.series ? [] : texts);
	const litAt = spec.series || spec.highlight === "none" ? -1 : spec.highlight === "max" ? values.indexOf(Math.max(...values)) : count - 1;
	const minorAt = (i: number): Minor => ({ minor: isMinor(i, count, steps.phone, litAt), minorWide: isMinor(i, count, steps.wide, litAt) });
	return {
		ok: true,
		unitNote: isWordUnit(spec.yUnit) ? spec.yUnit : "",
		yTicks: ticks,
		columns: spec.series ? [] : spec.rows.map((r, i) => ({ label: String(r[spec.x]), value: values[i], percent: pct(values[i]), text: formatValue(values[i], spec.yUnit), short: texts[i], lit: i === litAt, ...minorAt(i) })),
		steps,
		lines: columnLines(shown, steps),
		legend: names.map((name, i) => ({ name, slot: i + 1 })),
		groups: spec.series
			? labels.map((label, i) => ({
					label,
					...minorAt(i),
					bars: names.flatMap((name, j) => {
						const hit = spec.rows.find((r) => String(r[spec.x]) === label && String(r[spec.series as string]) === name);
						if (!hit) return [];
						const v = Number(hit[spec.y]);
						return [{ series: name, slot: j + 1, percent: pct(v), text: formatValue(v, spec.yUnit) }];
					}),
				}))
			: [],
	};
}

export interface StackModel {
	ok: true;
	share: boolean;
	legend: LegendItem[];
	rows: Array<{
		label: string;
		/** Bar length in percent of the longest total (always 100 when share). */
		percent: number;
		total: string;
		segments: Array<{ series: string; slot: number; value: number; width: number; text: string; inline: boolean; inlineWide: boolean }>;
	}>;
}

/**
 * Stacked horizontal bars: a row per label, a segment per series in legend order. Segment widths
 * are percentages of their own bar, so the bar length alone carries the total.
 */
export function stackModel(spec: ChartSpec): StackModel | ChartError {
	if (!spec.series) return fail("Stacked bars need a series column: the parts of each bar.");
	const names = seriesNames(spec);
	if (names.length < 2) return fail("Stacked bars need at least two series.");
	if (names.length > MAX_STACK_SERIES) return fail(`Too many series to stack: ${names.length} (at most ${MAX_STACK_SERIES}).`);
	if (spec.rows.some((r) => Number(r[spec.y]) < 0)) return fail("Stacked bars can't show negative values.");
	const share = spec.stackMode === "share";
	const labels = [...new Set(spec.rows.map((r) => String(r[spec.x])))];
	const valueOf = (label: string, name: string) =>
		spec.rows.filter((r) => String(r[spec.x]) === label && String(r[spec.series as string]) === name).reduce((s, r) => s + Number(r[spec.y]), 0);
	const totals = labels.map((l) => names.reduce((s, n) => s + valueOf(l, n), 0));
	const most = Math.max(...totals);
	if (most <= 0) return fail("The values add up to zero.");
	const totalTexts = totals.map((t) => formatValue(t, spec.yUnit));
	const phoneBar = (total: number) => (share ? undefined : stackBarWidth(totalTexts, total / most));
	return {
		ok: true,
		share,
		legend: names.map((name, i) => ({ name, slot: i + 1 })),
		rows: labels.map((label, i) => ({
			label,
			percent: share ? 100 : round((totals[i] / most) * 100),
			total: share ? "" : totalTexts[i],
			segments: names.map((name, j) => {
				const value = valueOf(label, name);
				const width = totals[i] > 0 ? round((value / totals[i]) * 100) : 0;
				const text = share ? `${round(width, 1)}%` : formatValue(value, spec.yUnit);
				const inlineWide = fitsInside(text, width, WIDE_BAR * (share ? 1 : totals[i] / most));
				return { series: name, slot: j + 1, value, width, text, inline: width >= INLINE_LABEL_MIN * 2 && fitsInside(text, width, phoneBar(totals[i])), inlineWide };
			}),
		})),
	};
}

export interface AreaModel {
	ok: true;
	legend: LegendItem[];
	unitNote: string;
	yTicks: Tick[];
	xLabels: AxisLabel[];
	/** Bottom series first. `polygon` fills the band, `line` is its top edge, both in plot units. */
	layers: Array<{ name: string; slot: number; polygon: string; line: string }>;
	hits: Hit[];
	/** A single area's latest value, printed at its end. */
	end?: PlotPoint;
}

/**
 * An area chart: one filled area from zero, or with a series column the areas stacked in legend
 * order (the top edge is the total). Every series needs a value at every point along the bottom.
 */
export function areaModel(spec: ChartSpec): AreaModel | ChartError {
	const xs: Cell[] = [...new Set(spec.rows.map((r) => r[spec.x]))];
	if (xs.length < 2) return fail("An area needs at least two points along the x axis.");
	const names = spec.series ? seriesNames(spec) : [""];
	if (names.length > MAX_AREA_SERIES) return fail(`Too many areas to stack: ${names.length} (at most ${MAX_AREA_SERIES}).`);
	const grid: number[][] = [];
	for (const name of names) {
		const row: number[] = [];
		for (const x of xs) {
			const hit = spec.rows.find((r) => r[spec.x] === x && (!spec.series || String(r[spec.series]) === name));
			const v = hit?.[spec.y];
			if (typeof v !== "number") return fail(`${name || spec.y} has no value for ${String(x)}; areas can't have gaps.`);
			if (v < 0) return fail("Areas start at zero; for values below zero use a line chart.");
			row.push(v);
		}
		grid.push(row);
	}
	const numeric = xs.every((x) => typeof x === "number");
	const [xMin, xMax] = numeric ? [Math.min(...(xs as number[])), Math.max(...(xs as number[]))] : [0, xs.length - 1];
	const pos = (x: Cell, i: number) => (numeric ? ((x as number) - xMin) / (xMax - xMin) : i / (xs.length - 1));
	const tops = xs.map((_, i) => grid.reduce((s, row) => s + row[i], 0));
	const { ticks, hi } = zeroTicks(Math.max(...tops), spec.yUnit);
	const y = (v: number) => round(((hi - v) / hi) * 1000);
	const px = xs.map((x, i) => round(pos(x, i) * 1000));

	const below = xs.map(() => 0);
	const layers = names.map((name, k) => {
		const top = xs.map((_, i) => below[i] + grid[k][i]);
		const upper = px.map((x, i) => `${x},${y(top[i])}`);
		const lower = px.map((x, i) => `${x},${y(below[i])}`).reverse();
		top.forEach((v, i) => (below[i] = v));
		return { name, slot: k + 1, polygon: [...upper, ...lower].join(" "), line: upper.join(" ") };
	});
	const series = names.map((name, k) => ({
		name,
		slot: k + 1,
		points: xs.map((x, i) => {
			const height = grid.slice(0, k + 1).reduce((sum, row) => sum + row[i], 0);
			return { left: round(pos(x, i) * 100), top: round(((hi - height) / hi) * 100), text: formatValue(grid[k][i], spec.yUnit), label: String(x) };
		}),
	}));
	return {
		ok: true,
		legend: spec.series ? names.map((name, i) => ({ name, slot: i + 1 })) : [],
		unitNote: isWordUnit(spec.yUnit) ? spec.yUnit : "",
		yTicks: ticks,
		xLabels: axisLabels(xs.map((x, i) => ({ label: String(x), percent: round(pos(x, i) * 100) }))),
		layers,
		hits: plotHits(series),
		...(spec.series ? {} : { end: series[0].points.reduce((a, b) => (b.left >= a.left ? b : a)) }),
	};
}

export interface CompareBar {
	value: number;
	text: string;
	percent: number;
	left?: number;
	width?: number;
}

export interface CompareModel {
	ok: true;
	legend: LegendItem[];
	rows: Array<{ label: string; from: CompareBar; to: CompareBar; change: number }>;
	/** Only when a value is below zero: where zero sits, in percent of the track. */
	zero?: number;
}

/**
 * Before and after: two values per label (the series column's two values, in the order they first
 * appear) as a pair of bars on one scale, the earlier muted, rows sorted by the change.
 */
export function compareModel(spec: ChartSpec): CompareModel | ChartError {
	if (!spec.series) return fail("A comparison needs a series column with the two things compared, e.g. 2025 and 2026.");
	const names = seriesNames(spec);
	if (names.length !== 2) return fail(`A comparison needs exactly two series; the data has ${names.length}.`);
	const labels = [...new Set(spec.rows.map((r) => String(r[spec.x])))];
	const pairs: Array<{ label: string; a: number; b: number }> = [];
	for (const label of labels) {
		const get = (name: string) => spec.rows.find((r) => String(r[spec.x]) === label && String(r[spec.series as string]) === name)?.[spec.y];
		const a = get(names[0]);
		const b = get(names[1]);
		if (typeof a !== "number" || typeof b !== "number") return fail(`${label} needs a value for both ${names[0]} and ${names[1]}.`);
		pairs.push({ label, a, b });
	}
	const { span, ...zero } = barScale(pairs.flatMap((p) => [p.a, p.b]));
	const point = (value: number): CompareBar => ({ value, text: formatValue(value, spec.yUnit), ...span(value) });
	return {
		ok: true,
		legend: [
			{ name: names[0], slot: 6, tone: "past" },
			{ name: names[1], slot: 1, tone: "lit" },
		],
		rows: pairs
			.map((p) => ({ label: p.label, from: point(p.a), to: point(p.b), change: round(p.b - p.a, 10) }))
			.sort((x, y) => y.change - x.change),
		...zero,
	};
}

export interface ShareModel {
	ok: true;
	parts: Array<{ label: string; slot: number; share: number; text: string; inline: boolean }>;
}

/** Parts of one whole as one segmented bar, in the author's order, palette slots 1 to 6. */
export function shareModel(spec: ChartSpec): ShareModel | ChartError {
	if (spec.series) return fail("Parts of one whole show one series; for several, use stacked bars.");
	if (spec.rows.length > MAX_SHARE_PARTS) return fail(`Parts of a whole read badly past ${MAX_SHARE_PARTS}; use bars.`);
	const values = spec.rows.map((r) => Number(r[spec.y]));
	if (values.some((v) => v < 0)) return fail("Parts of a whole can't be negative.");
	const total = values.reduce((s, v) => s + v, 0);
	if (total <= 0) return fail("The values add up to zero.");
	return {
		ok: true,
		parts: spec.rows.map((r, i) => {
			const share = (values[i] / total) * 100;
			const text = percentText(share);
			return { label: String(r[spec.x]), slot: i + 1, share: round(share), text, inline: share >= INLINE_LABEL_MIN && fitsInside(text, share) };
		}),
	};
}
