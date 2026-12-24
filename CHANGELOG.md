# Changelog

Every change to Folio gets an entry and a version bump (semver), released as a `v{version}` tag. The version lives in `package.json` and `FOLIO_VERSION` in `src/plugin.js`; a test fails if they or this file disagree.

## 0.9.0 (unreleased)

A new design for every chart and every block, five new blocks, and layouts that make room for their own text. Saved content keeps working: no field, block or chart type was removed or renamed.

### Charts

- **New design**: a light panel with a figure number, the title, an optional **key figure** printed large beside the finding, thin marks, one highlighted column, and a foot with the source, "Show the data" and "Cite this chart".
- **Room for labels and values**: the value column, the axis, column labels and phone labels are sized on the server from the text they hold (`src/chart/sizing.ts`), so a long figure or name no longer covers a bar, touches its neighbour or leaves the panel. Figures print inside a segment only where they fit. Charts respond to the width of their own column, not only the screen's.
- New chart type **Parts of one whole** (`share`): one segmented bar, up to 6 parts. Donut stays.
- New chart fields **Key figure** (`figure`) and **Column to highlight** (`highlight`: last, highest or none).
- New options: `brandName`, `citation`, `figureNumbers` and `sourceLinks` (also used by metric cards). The defaults keep source links as they were.
- Tooltips on columns, lines, areas, scatter, histogram and segmented bars, in CSS only; on a line they list every series at that point.
- Waterfall steps become rows on phones, and wherever their names don't fit, so every step stays named.

**What looks different on a saved chart**

- The description, before now only read by screen readers, is shown as the finding.
- **Columns** light the last one unless "Column to highlight" says otherwise.
- **Before and after** (`compare`) is a pair of bars per row instead of two joined dots, still sorted by the change.
- **Line**: when every value sits high (the lowest above 40% of the highest), the axis no longer starts at zero, and the latest value is printed at the end of a single line.

**Breaking for sites that style Folio themselves**

- Chart class names inside `.folio-chart` changed (for example `folio-bars__*` is now `folio-rows__*`), and `charts-more.css` is gone. Colours and sizes set through `--folio-*` variables carry on working.
- `--folio-series-1` now follows `--folio-accent` unless set, and the sixth series is violet, because grey now means the earlier of two values.
- New variables: `--folio-track`, `--folio-past`, `--folio-dim`, `--folio-dim-hover`, `--folio-heat` and `--folio-series-1-ink` to `-6-ink`.
- Chart styles are no longer part of `emdash-folio/styles.css`; the chart block loads its own.

### Demo and setup

- `demo/`: a small EmDash site with every block and chart type filled in, to try Folio or check a change. It is not part of the installed package.
- The README's install steps cover registering, restarting, and what to check when a block doesn't show.
- Dropdowns in the editor forms start on their default choice instead of empty.

### Blocks

- **Five new blocks**: **Checklist** (`folioChecklist`), **Cards** (`folioCards`), **Quote** (`folioQuote`), **Call to action** (`folioCta`) and **FAQ** (`folioFaq`).
- `faqPage()` in the new entry `emdash-folio/faq` builds FAQPage markup from a page's FAQ blocks.
- **New design** for all blocks, matching the charts: light panels, one accent colour, ticks and crosses. Blocks respond to the width of their own column, not only the screen's.
- **Bold and links in text**: the longer text fields take `**bold**` and `[words](/page)`. Links under a `paidLinks` prefix are marked as paid. The marks are left out of HowTo and FAQPage markup.
- **Table**: a short table stays a table on phones instead of a card per row; in cards, long text gets the full width.
- **Metric cards**: one strip, with figures sized so the longest never breaks mid word.
- **Timeline**: a note and a source; an event may have only its detail text.
- **Pros and cons**: a title, and up to 20 items per list (was 10). **TL;DR**: up to 10 points (was 6).

**What looks different on a saved page**

- Text that already holds `**words**` or `[words](link)` now shows as bold or a link.
- The verdict and the snapshot's score are no longer on a dark background; timeline dates sit above each event at every width.
- A TL;DR with more than 6 points, or a pros and cons list with more than 10 items, now shows the ones that were cut.

**Breaking for sites that style Folio themselves**

- Class names inside the blocks changed (for example `folio-pc__*` and `folio-pair__*` are now `folio-sides__*` and `folio-marks`).
- New variables: `--folio-live-fill`, `--folio-bad`, `--folio-bad-fill` and `--folio-rail`. `--folio-shadow` is gone.
- `emdash-folio/styles.css` now holds the variables and the shared base only; each block loads its own styles.

## 0.8.0 (2026-11-05)

- **Breaking for sites that relied on it:** Folio no longer reads any `--cz-*` variables. Its defaults are now plain, neutral values. A site that wants its own colours sets `--folio-*` variables in a plain `.folio { … }` rule (see Styling in the README).
- A test fails if any Folio stylesheet reads a variable that isn't `--folio-*`.

## 0.7.1 (2026-11-05)

- Scatter: a word unit for the bottom axis (for example "MB") is now named under the axis; before, it was lost.
- Histogram: the count axis uses whole steps (0, 5, 10, 15), never fractions like 2.5.
- Neutral placeholders in the steps and metric cards editor fields.
- README rewritten as a full product page, with chart screenshots.

## 0.7.0 (2026-11-05)

- Six more chart types in the chart block, drawn by Folio's own code: **Scatter** (`scatter`), **Histogram** (`histogram`), **Heatmap** (`heatmap`), **Funnel** (`funnel`), **Waterfall** (`waterfall`) and **Bars plus a line** (`combo`, the line on its own right axis). Each says why when the data doesn't fit.
- **Bars below zero**: bar charts with a negative value now diverge from a zero line instead of being refused. All-positive bar charts render exactly as before.
- **Grouped columns**: columns take a series column (up to 4 side by side per label).
- New fields: the line's column and unit (bars plus a line), the unit along the bottom (scatter), the number of ranges (histogram) and the final bar's label (waterfall).
- Column, histogram and combo plots get headroom so value labels never touch the title.
- Rules in `src/chart/extra-rules.ts`, rendering in `src/chart/ExtraCharts.astro`, styles in `src/styles/charts-extra.css`, all tested.

## 0.6.0 (2026-11-05)

- Four new chart types in the chart block, drawn by Folio's own code like the others: **Columns** (`column`: vertical, one series, up to 12), **Stacked bars** (`stacked`: needs a series column, up to 6 parts; "Totals" keeps bar lengths, "Shares" draws every bar as 100%), **Area** (`area`: one area from zero, or up to 4 stacked by a series column; no gaps) and **Comparison** (`compare`: exactly two series, e.g. 2025 and 2026, as two dots per row on one scale, sorted by the change; the earlier value is grey). Each says why when the data doesn't fit.
- New field **Stacked bars show** (`stackMode`).
- Layout rules in `src/chart/more-rules.ts`, styles in `src/styles/charts-more.css`, all tested.

## 0.5.0 (2026-11-05)

- Ten new blocks, all server rendered with fields: **TL;DR** (`folioTldr`), **Steps** (`folioSteps`), **Callout** (`folioCallout`: tip, warning, insight), **Metric cards** (`folioMetrics`), **Timeline** (`folioTimeline`), **Table** (`folioTable`), **Pros and cons** (`folioProsCons`), **Verdict** (`folioVerdict`), **Choose A or B** (`folioChoose`) and **Who it's for** (`folioAudience`). Layouts as approved in the 2026-11-05 mockup; phones get stacked cards, and the table turns each row into a card.
- `stepsHowTo()` in the new entry `emdash-folio/steps` builds HowTo markup from the steps block, so the page and its schema can't disagree.
- Lists are typed one item per line (`lines()`), with habit bullets removed. Pasted rows for the chart and the table share one parser (`src/shared/grid.ts`); the chart reads them as before.
- New styles live in `src/styles/blocks.css`, using only the existing `--folio-*` variables.

## 0.4.0 (2026-11-05)

- Folio moves to its own repository (`couponzania/emdash-folio`, MIT licence) with its own tests, type check and CI. History from the site's `emdash/packages/folio` is kept.
- **`folioPlugin(options)`** (`emdash-folio/plugin`): the plugin descriptor, so a site registers Folio by package name (`entrypoint: "emdash-folio"`, `componentsEntry: "emdash-folio/blocks"`) instead of file paths. Plain JavaScript, so the Astro config can import it from `node_modules`.
- **`paidLinks` option** (breaking): which link prefixes count as paid links. A snapshot button under one gets `rel="sponsored nofollow noopener noreferrer"`. Default: none (before, `/go/` and every other site were always paid). To keep the old behaviour, pass `paidLinks: ["/go/", "http://", "https://"]`.
- New entry `emdash-folio/review-snapshot` (`SNAPSHOT_TYPE`, `snapshotReview()`, `snapshotData()`, `parseScore()`) for building Review markup, and `emdash-folio/styles.css`.
- The default `--folio-*` variables sit under `:where(.folio)`, so a site overrides one with a plain `.folio { … }` rule. Nothing looks different.
- The snapshot button link placeholder no longer names a site path.

## 0.3.0 (2026-11-05)

- **Chart** block (`folioChart`): bar, line and donut charts from pasted data (CSV, tabs from a spreadsheet, or semicolons), drawn on the server with Folio's own code, no chart library. Bars are HTML rows (labels never shrink on phones); a line is an SVG plot stretched to its box with HTML axis labels and points over it; a donut is SVG arcs from fixed geometry with the largest share in the centre. Every chart has its description for screen readers, a data table, an optional note and a linked source. A chart that can't be drawn shows why (missing column, a value that isn't a number, a negative bar, more than six slices).
- Series colours: the brand blue, then Okabe and Ito's colour-blind-safe palette (`--folio-series-1` to `-6`).

## 0.2.0 (2026-11-05)

- **Review snapshot** block (`folioSnapshot`): the verdict card at the top of a review, with what is reviewed and its type, the verdict, an overall score out of 10 (or the average of the score rows when left blank), key stats, score rows with bars, "Skip it if", the checked date with a note, and up to two links. Server rendered; stacks on phones.
- `snapshotReview()` builds the Review markup's own part from the same fields, so the schema can't disagree with the card. The site's `blog-schema.ts` now uses it, and no longer guesses a Review from `shr-verdict` markup and the post title.
- Buttons to `/go/` redirects or other sites get `rel="sponsored nofollow noopener noreferrer"`, as the site's own offer links do.
- Shared field helpers (`src/shared/fields.ts`) for text, safe links and repeater rows; the sale calendar uses them too.

## 0.1.0 (2026-11-05)

- First version: the package, its plugin registration, and the **Sale calendar** block (`folioSaleCalendar`). It replaces the WordPress `[czania_sale_calendar]` shortcode, which stopped running when the site moved to EmDash, with the same rules: next dates and status (Live now, Expected, Not announced) worked out on the server for the site's calendar day. Plain English windows ("16 Jul to 31 Jul", "around 25 Dec", "not regular: …") alongside the old formats.
