// How much room a chart's text needs. Text on a chart keeps one size at every width, so the room
// around it (the value column, the axis, the lines of labels) is worked out here from the text
// itself, on the server. Sizes are in rem or em, so they follow the reader's own font size.

/** A full width bar on a small phone, in px. */
const PHONE_BAR = 245;
/** The gap, in percent of the plot's width, a phone needs between two labels under an axis. */
export const PHONE_LABEL_GAP = 25;
/** The same beside the first and last label, which are set inward from the plot's edge. */
export const PHONE_EDGE_GAP = 32;
/** One label character, in percent of a small phone's plot and of a wide one. */
const PHONE_CHAR = 3.5;
const WIDE_CHAR = 1.15;
/** Characters across a whole row of column labels, on a small phone and on a wide page. */
export const LABEL_CHARS = { phone: 28, wide: 80 };
/** Up to this many columns, a phone keeps every label that fits. */
const ALL_LABELS_MAX = 3;

/** Whether a figure fits inside its segment on a small phone: `share` is the segment's percent of a bar `barWidth` px long. */
export const fitsInside = (text: string, share: number, barWidth = PHONE_BAR): boolean => (share / 100) * barWidth >= text.length * 6.8 + 8;

/** Room for the axis figures beside a plot, in rem, wide enough for the longest ("$4,000,000"). */
export const axisRoom = (labels: string[]): number => Math.max(2.75, Math.ceil(longest(labels) * 7 + 12) / 16);

/** Room for a chart's values beside its bars, in em, wide enough for the longest ("12.78 billion"). */
export const valueRoom = (texts: string[]): number => Math.max(4.2, Math.round(longest(texts) * 5.6) / 10);

/** Room right of a line for its last value, in rem: the characters and the gap. */
export const endRoom = (text: string): number => Math.ceil(text.length * 8.6 + 24) / 16;

/** The length in px of a stacked bar on a small phone, beside its printed total. */
export function stackBarWidth(totals: string[], share: number): number {
	const totalRoom = Math.min(valueRoom(totals) * 14, PHONE_BAR * 0.55) + 12;
	return (PHONE_BAR - totalRoom) * share;
}

const longest = (texts: string[]) => Math.max(0, ...texts.map((t) => t.length));
const longestWord = (texts: string[]) => longest(texts.flatMap((t) => t.split(/\s+/)));

export interface Steps {
	phone: number;
	wide: number;
}

/** Which columns keep their label and value: every Nth, so the longest value or word never meets its neighbour. */
export function labelSteps(labels: string[], texts: string[]): Steps {
	const chars = Math.max(longest(texts), longestWord(labels)) + 1;
	const step = (across: number) => Math.max(1, Math.ceil((labels.length * chars) / across));
	return { phone: Math.max(labels.length > ALL_LABELS_MAX ? 2 : 1, step(LABEL_CHARS.phone)), wide: step(LABEL_CHARS.wide) };
}

/** Whether column `i` hides its label: it isn't a whole number of steps from the lit column, else from the last. */
export const isMinor = (i: number, count: number, step: number, litAt = -1): boolean => ((litAt < 0 ? count - 1 : litAt) - i) % step !== 0;

/** How many lines the longest label takes when each has `chars` characters across. */
export function labelLines(labels: string[], chars: number): number {
	return Math.max(1, ...labels.map((l) => linesOf(l, chars)));
}

function linesOf(label: string, chars: number): number {
	let lines = 1;
	let used = 0;
	for (const word of label.split(/\s+/)) {
		const next = used === 0 ? word.length : used + 1 + word.length;
		if (used > 0 && next > chars) {
			lines++;
			used = word.length;
		} else used = next;
		// A word longer than the line breaks across lines.
		if (used > chars) {
			lines += Math.ceil(used / chars) - 1;
			used = used % chars || chars;
		}
	}
	return lines;
}

/** Lines of room under a row of columns, at each width. Side labels get half the width when few are kept (they open inward). */
export function columnLines(labels: string[], steps: Steps): Steps {
	const lines = (chars: number, step: number) =>
		labelLines(labels, Math.max(1, Math.floor((chars * (step > 2 ? (step + 1) / 2 : step)) / Math.max(1, labels.length))));
	return { phone: lines(LABEL_CHARS.phone, steps.phone), wide: lines(LABEL_CHARS.wide, steps.wide) };
}

export interface AxisLabel {
	label: string;
	percent: number;
	/** Hidden on a phone, where it would touch a kept neighbour. */
	minor: boolean;
	/** Hidden on a wide page too. */
	minorWide: boolean;
}

type Place = { label: string; percent: number };

/** The labels to hide so none touch: keep the first, then each one far enough from the last kept; the last always stays. */
function crowded(labels: Place[], gap: number, edgeGap: number): boolean[] {
	const hidden = labels.map(() => true);
	const end = labels.length - 1;
	let kept = 0;
	labels.forEach((l, i) => {
		if (i === 0 || l.percent - labels[kept].percent >= (kept === 0 ? edgeGap : gap)) {
			hidden[i] = false;
			kept = i;
		}
	});
	if (end < 1) return hidden;
	hidden[end] = false;
	const before = hidden.lastIndexOf(false, end - 1);
	if (before > 0 && labels[end].percent - labels[before].percent < edgeGap) hidden[before] = true;
	return hidden;
}

/** Labels under an axis, each marked where a phone or a wide page can't fit it. */
export function axisLabels(labels: Place[]): AxisLabel[] {
	const chars = longest(labels.map((l) => l.label));
	const phone = chars * PHONE_CHAR;
	const wide = chars * WIDE_CHAR + 1.5;
	const minor = crowded(labels, Math.max(PHONE_LABEL_GAP, phone + 4), Math.max(PHONE_EDGE_GAP, phone * 1.5 + 4));
	const minorWide = crowded(labels, wide, wide);
	return labels.map((l, i) => ({ ...l, minor: minor[i], minorWide: minorWide[i] }));
}

/** Tooltips near either side open inward, so they never stick out past the screen edge. */
export const edge = (percent: number): "start" | "end" | undefined => (percent >= 70 ? "end" : percent <= 30 ? "start" : undefined);
export const edgeAt = (i: number, count: number) => edge(count > 1 ? (i / (count - 1)) * 100 : 50);
