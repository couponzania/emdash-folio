// The chart block as the editor sees it: pick a chart, paste the data, name the columns.
// The fields' action_ids are the keys chartSpec() reads.
import type { PortableTextBlockConfig } from "emdash";

export const CHART_TYPE = "folioChart";

export const chartBlock: PortableTextBlockConfig = {
	type: CHART_TYPE,
	label: "Chart",
	description: "Fourteen chart types from pasted data, with the key figure, the finding, a data table and the source",
	category: "Folio",
	fields: [
		{
			type: "select",
			action_id: "kind",
			initial_value: "bar",
			label: "Chart",
			options: [
				{ label: "Bars: compare or rank amounts", value: "bar" },
				{ label: "Line: change over time", value: "line" },
				{ label: "Donut: parts of one whole (up to 6)", value: "donut" },
				{ label: "Parts of one whole as a single bar (up to 6)", value: "share" },
				{ label: "Columns: a few periods side by side (up to 12; the last is highlighted)", value: "column" },
				{ label: "Stacked bars: parts of a whole across groups (needs a series column)", value: "stacked" },
				{ label: "Area: a total over time (a series column stacks up to 4)", value: "area" },
				{ label: "Before and after: two values per row (a series column with exactly 2 values)", value: "compare" },
				{ label: "Scatter: two measures against each other (numbers in both columns)", value: "scatter" },
				{ label: "Histogram: how one column's values are spread (no label column)", value: "histogram" },
				{ label: "Heatmap: a grid shaded by value (columns across, series down)", value: "heatmap" },
				{ label: "Funnel: how many make it through each stage (up to 8)", value: "funnel" },
				{ label: "Waterfall: changes adding up to a total (up to 12)", value: "waterfall" },
				{ label: "Bars plus a line: two measures with different units", value: "combo" },
			],
		},
		{ type: "text_input", action_id: "title", label: "Title", placeholder: "Members by year, 2020 to 2025" },
		{ type: "text_input", action_id: "figure", label: "Key figure (optional, shown large)", placeholder: "250 million" },
		{
			type: "text_input",
			action_id: "description",
			label: "The finding (required)",
			multiline: true,
			placeholder: "One sentence, shown beside the key figure: Members grew from 150 million in 2020 to 250 million in 2025.",
		},
		{
			type: "text_input",
			action_id: "data",
			label: "Data",
			multiline: true,
			placeholder: "Paste from a spreadsheet, or type CSV. The first row names the columns.\nYear,Members\n2020,150\n2025,250",
		},
		{ type: "text_input", action_id: "x", label: "Column for the labels (bars, slices) or along the bottom (line)", placeholder: "Year" },
		{ type: "text_input", action_id: "y", label: "Column of values", placeholder: "Members" },
		{ type: "text_input", action_id: "series", label: "Column that splits rows into series (optional)", placeholder: "Market" },
		{
			type: "select",
			action_id: "stackMode",
			initial_value: "total",
			label: "Stacked bars show (stacked bars only)",
			options: [
				{ label: "Totals: longer bars for bigger totals", value: "total" },
				{ label: "Shares: every bar as 100%", value: "share" },
			],
		},
		{
			type: "select",
			action_id: "highlight",
			initial_value: "last",
			label: "Column to highlight (columns only)",
			options: [
				{ label: "The last one: the latest period (default)", value: "last" },
				{ label: "The highest value: for categories and other non time order", value: "max" },
				{ label: "None", value: "none" },
			],
		},
		{ type: "text_input", action_id: "yUnit", label: "Unit (optional)", placeholder: "%, $, ₹, million" },
		{ type: "text_input", action_id: "y2", label: "Column for the line (bars plus a line only)", placeholder: "Conversion rate" },
		{ type: "text_input", action_id: "y2Unit", label: "The line's unit (optional)", placeholder: "%" },
		{ type: "text_input", action_id: "xUnit", label: "Unit along the bottom (scatter only, optional)", placeholder: "$" },
		{ type: "text_input", action_id: "bins", label: "Number of ranges (histogram only, optional, 2 to 30)", placeholder: "8" },
		{ type: "text_input", action_id: "totalLabel", label: "Label of the final bar (waterfall only, optional)", placeholder: "Total" },
		{ type: "text_input", action_id: "caption", label: "Note under the chart (optional)", multiline: true, placeholder: "Figures for each calendar year; 2025 is an estimate." },
		{ type: "text_input", action_id: "sourceName", label: "Source", placeholder: "Annual report 2025" },
		{ type: "text_input", action_id: "sourceLink", label: "Source link (optional)", placeholder: "https://…" },
	],
};
