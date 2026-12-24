// Sample charts for the render test: every kind with everyday data, and the awkward cases (long
// names, long figures, many columns, values below zero, gaps). All figures are made up.
export type SampleChart = Record<string, unknown> & { _type: string; _key: string };

const months = "January February March April May June July August September October November December".split(" ");
const csv = (head: string, rows: Array<Array<string | number>>) => [head, ...rows.map((r) => r.map((c) => (String(c).includes(",") ? `"${c}"` : c)).join(","))].join("\n");
const chart = (_key: string, fields: Record<string, unknown>): SampleChart => ({ _type: "folioChart", _key, ...fields });
const source = { sourceName: "Sample data", sourceLink: "https://example.com/data" };

export const kinds: SampleChart[] = [
	chart("bar", {
		kind: "bar", title: "How readers find new articles", figure: "44.1%", yUnit: "%", x: "Channel", y: "Readers", ...source,
		description: "Search brings in the largest share of new readers, more than newsletters and social posts together.",
		data: csv("Channel,Readers", [["Search", 44.1], ["Newsletter", 21.6], ["Social posts", 17.2], ["Links from other sites", 10.1], ["Direct", 7]]),
	}),
	chart("column", {
		kind: "column", title: "Members by year", figure: "250 million", yUnit: "million", x: "Year", y: "Members", ...source,
		description: "Members grew from 150 million in 2020 to 250 million in 2025.", caption: "Figures for each calendar year; 2025 is an estimate.",
		data: csv("Year,Members", [[2020, 150], [2021, 172], [2022, 200], [2023, 214], [2024, 231], [2025, 250]]),
	}),
	chart("line", {
		kind: "line", title: "Share of orders placed on a phone", figure: "71.4%", yUnit: "%", x: "Month", y: "Share", ...source,
		description: "Phone orders passed 70% for the first time in November, up from 58.2% in January.",
		data: csv("Month,Share", [58.2, 59.1, 60.4, 60.1, 62.8, 64, 65.3, 65.1, 67.9, 69.2, 70.6, 71.4].map((v, i) => [months[i].slice(0, 3), v])),
	}),
	chart("compare", {
		kind: "compare", title: "Time to publish, before and after templates", figure: "−3.2 hours", yUnit: "hours", x: "Article", y: "Hours", series: "When", ...source,
		description: "Every type of article is quicker to publish with templates; guides save the most time.",
		data: csv("Article,When,Hours", [["News", "Before", 2.1], ["News", "After", 1.4], ["Reviews", "Before", 6.5], ["Reviews", "After", 4.8], ["Guides", "Before", 9.4], ["Guides", "After", 6.2]]),
	}),
	chart("share", {
		kind: "share", title: "Where support questions come from", figure: "46%", x: "Topic", y: "Questions", ...source,
		description: "Almost half of all support questions are about delivery.",
		data: csv("Topic,Questions", [["Delivery", 460], ["Returns", 270], ["Payments", 160], ["Accounts", 70], ["Other", 40]]),
	}),
	chart("donut", {
		kind: "donut", title: "Visits by device", figure: "68%", x: "Device", y: "Visits", yUnit: "%", ...source,
		description: "Two in three visits come from a phone.",
		data: csv("Device,Visits", [["Phone", 68], ["Desktop", 25], ["Tablet", 5.5], ["Other", 1.5]]),
	}),
	chart("stacked", {
		kind: "stacked", title: "Orders by region and channel", figure: "9,400", x: "Region", y: "Orders", series: "Channel", ...source,
		description: "The north places the most orders, and app orders lead in every region.",
		data: csv("Region,Channel,Orders", [["North", "App", 5200], ["North", "Web", 3100], ["North", "Store", 1100], ["South", "App", 3900], ["South", "Web", 2200], ["South", "Store", 900], ["West", "App", 2100], ["West", "Web", 1500], ["West", "Store", 300]]),
	}),
	chart("area", {
		kind: "area", title: "Articles in the archive", figure: "4,120", x: "Year", y: "Articles", ...source,
		description: "The archive has grown every year and passed 4,000 articles in 2025.",
		data: csv("Year,Articles", [[2018, 320], [2019, 810], [2020, 1390], [2021, 1980], [2022, 2480], [2023, 3010], [2024, 3620], [2025, 4120]]),
	}),
	chart("scatter", {
		kind: "scatter", title: "Page weight and loading time", figure: "2.5 seconds", x: "Weight", y: "Seconds", series: "Page", xUnit: "MB", yUnit: "seconds", ...source,
		description: "Pages under 1 MB load within 2.5 seconds; heavier shop pages take the longest.",
		data: csv("Weight,Seconds,Page", [[0.4, 1.1, "Article"], [0.6, 1.4, "Article"], [0.7, 1.9, "Article"], [0.9, 2.4, "Article"], [1.3, 2.7, "Article"], [1.6, 3.6, "Shop"], [2.1, 3.9, "Shop"], [2.6, 5.2, "Shop"], [3.1, 5.6, "Shop"], [3.4, 6.8, "Shop"]]),
	}),
	chart("histogram", {
		kind: "histogram", title: "How long people read", figure: "4 to 6 minutes", y: "Minutes", bins: "8", ...source,
		description: "Most visits last four to six minutes; few pass ten.",
		data: `Minutes\n${[1, 1.5, 2, 2.2, 2.8, 3, 3.1, 3.5, 3.6, 4, 4.1, 4.2, 4.4, 4.5, 4.7, 4.9, 5, 5.1, 5.2, 5.5, 5.8, 6, 6.1, 6.4, 6.9, 7.2, 7.5, 8.1, 8.8, 9.4, 10.5, 12.2, 14.8].join("\n")}`,
	}),
	chart("heatmap", {
		kind: "heatmap", title: "Visits by day and time", figure: "Sunday, 9 pm", x: "Time", y: "Visits", series: "Day", ...source,
		description: "Evenings are busiest all week, and Sunday evening is the peak.",
		data: csv("Day,Time,Visits", ["Mon", "Wed", "Fri", "Sun"].flatMap((d, i) => ["6 am", "9 am", "12 pm", "3 pm", "6 pm", "9 pm"].map((t, j) => [d, t, 12 + i * 6 + j * 11 + ((i * j) % 5) * 4]))),
	}),
	chart("funnel", {
		kind: "funnel", title: "From visit to order", figure: "3.1%", x: "Stage", y: "People", ...source,
		description: "Three in a hundred visitors place an order; most leave before adding anything to the basket.",
		data: csv("Stage,People", [["Visited the shop", 48200], ["Viewed a product", 21900], ["Added to basket", 5300], ["Placed an order", 1490]]),
	}),
	chart("waterfall", {
		kind: "waterfall", title: "What a customer pays", figure: "$94", x: "Step", y: "Change", yUnit: "$", totalLabel: "You pay", ...source,
		description: "A member discount and a voucher bring a $120 order down to $94 after delivery and tax.",
		data: csv("Step,Change", [["List price", 120], ["Member discount", -24], ["Voucher", -15], ["Delivery", 5], ["Tax", 8]]),
	}),
	chart("combo", {
		kind: "combo", title: "Orders and return rate", figure: "4.8%", x: "Quarter", y: "Orders", y2: "Return rate", y2Unit: "%", ...source,
		description: "Orders rose through the year while the return rate fell to 4.8%.",
		data: csv("Quarter,Orders,Return rate", [["Q1", 1200, 7.9], ["Q2", 1450, 7.1], ["Q3", 1710, 5.6], ["Q4", 2350, 4.8]]),
	}),
];

export const variants: SampleChart[] = [
	chart("bar-grouped", { kind: "bar", title: "Open rate by list", x: "List", y: "Rate", series: "Year", yUnit: "%", description: "Every list opens more this year.", data: csv("List,Year,Rate", [["Weekly digest", 2025, 31], ["Weekly digest", 2026, 38], ["Product news", 2025, 22], ["Product news", 2026, 27]]) }),
	chart("bar-negative", { kind: "bar", title: "Change in visits", x: "Section", y: "Change", yUnit: "%", description: "Guides grew while news shrank.", data: csv("Section,Change", [["Guides", 32.5], ["Reviews", 12], ["News", -18.4]]) }),
	chart("bar-long", { kind: "bar", title: "Long names and long figures", x: "Name", y: "Value", yUnit: "billion dollars", description: "Names wrap and long figures keep their own room.", data: csv("Name,Value", [["International marketplace and logistics services", 1234.56], ["Averyveryverylongunbrokenproductname", 987.65], ["Short", 12.3]]) }),
	chart("column-grouped", { kind: "column", title: "Orders by store", x: "Year", y: "Orders", series: "Store", description: "Both stores grew every year.", data: csv("Year,Store,Orders", [2023, 2024, 2025].flatMap((y, i) => [[y, "Online", 40 + i * 14], [y, "High street", 30 + i * 5]])) }),
	chart("column-many", { kind: "column", title: "Twelve months with long figures", x: "Month", y: "Rate", yUnit: "%", highlight: "max", description: "November is the highest of the year.", data: csv("Month,Rate", months.map((m, i) => [m, i === 10 ? 250.5 : 100.5 + i * 3])) }),
	chart("line-series", { kind: "line", title: "Plans over time", x: "Year", y: "Users", series: "Plan", yUnit: "thousand", description: "Pro overtook Basic in 2024. Team has no figure for 2023.", data: csv("Year,Plan,Users", [[2021, "Basic", 40], [2022, "Basic", 44], [2023, "Basic", 45], [2024, "Basic", 43], [2025, "Basic", 41], [2021, "Pro", 12], [2022, "Pro", 21], [2023, "Pro", 36], [2024, "Pro", 49], [2025, "Pro", 63], [2021, "Team", 4], [2022, "Team", 9], [2023, "Team", ""], [2024, "Team", 15], [2025, "Team", 22]]) }),
	chart("line-long", { kind: "line", title: "Long dates and a long end value", x: "Month", y: "Revenue", yUnit: "$", description: "Revenue passed four million dollars in December.", data: csv("Month,Revenue", months.map((m, i) => [`${m} 2026`, 1200000 + i * 262000])) }),
	chart("line-negative", { kind: "line", title: "Net change by month", x: "Month", y: "Net", description: "The balance turned positive in April.", data: csv("Month,Net", [["Jan", -12], ["Feb", -8], ["Mar", -3], ["Apr", 6], ["May", 14]]) }),
	chart("area-stacked", { kind: "area", title: "Traffic by source", x: "Year", y: "Visits", series: "Source", yUnit: "million", description: "Search and email both grew; the top edge is the total.", data: csv("Year,Source,Visits", [2021, 2022, 2023, 2024, 2025].flatMap((y, i) => [[y, "Search", 10 + i * 4], [y, "Email", 4 + i * 2], [y, "Social", 6 + (i % 3)]])) }),
	chart("compare-negative", { kind: "compare", title: "Margin before and after", x: "Line", y: "Margin", series: "Year", yUnit: "%", description: "Books moved from a loss to a profit.", data: csv("Line,Year,Margin", [["Books", 2025, -8], ["Books", 2026, 6], ["Games", 2025, 14], ["Games", 2026, 11]]) }),
	chart("stacked-share", { kind: "stacked", stackMode: "share", title: "Channel mix by age", x: "Age", y: "People", series: "Channel", description: "Search matters more with age.", data: csv("Age,Channel,People", [["18 to 29", "Search", 40], ["18 to 29", "Email", 15], ["18 to 29", "Social", 45], ["30 to 44", "Search", 55], ["30 to 44", "Email", 22], ["30 to 44", "Social", 23], ["45 and over", "Search", 70], ["45 and over", "Email", 27], ["45 and over", "Social", 3]]) }),
	chart("histogram-many", { kind: "histogram", title: "Many narrow ranges", y: "Price", yUnit: "$", bins: "30", description: "Prices spread evenly with a peak in the middle.", data: `Price\n${Array.from({ length: 300 }, (_, i) => Math.round(1000 + ((i * 37) % 300) * 9 + ((i * 13) % 100) * 6)).join("\n")}` }),
	chart("heatmap-wide", { kind: "heatmap", title: "Twelve months across", x: "Month", y: "Rate", series: "Store", yUnit: "%", description: "December is strongest in every store.", data: csv("Store,Month,Rate", ["City centre", "Airport"].flatMap((s, i) => months.map((m, j) => [s, m, j === 3 ? "" : 10 + j * 6 + i * 4]))) }),
	chart("waterfall-many", { kind: "waterfall", title: "Twelve steps with long names", x: "Step", y: "Change", yUnit: "$", totalLabel: "Final balance", description: "The balance dips below zero in the middle and recovers.", data: csv("Step,Change", [["Opening balance", 4000], ["Rent and utilities", -3200], ["Salaries", -2600], ["Subscriptions", 1900], ["Advertising income", 2400], ["Software", -450], ["Travel", -300], ["Consulting", 1500], ["Equipment", -900], ["Refunds", -150], ["Grants", 800], ["Taxes", -700]]) }),
	chart("combo-many", { kind: "combo", title: "Twelve months, two word units", x: "Month", y: "Revenue", yUnit: "million", y2: "Rating", y2Unit: "stars", description: "Revenue and ratings both rose over the year.", data: csv("Month,Revenue,Rating", months.map((m, i) => [m, 20 + i * 3, 3.1 + i * 0.12])) }),
];

export const broken = chart("broken", { kind: "bar", x: "A", y: "B", description: "Never drawn.", data: "A,B\nx,lots" });
