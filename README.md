# Folio

**Article blocks and charts for any EmDash site.** Folio adds 18 ready-made blocks to the EmDash editor: charts, tables, steps, checklists, metric cards, timelines, pros and cons, verdicts, quotes, FAQs and more. Authors fill in fields in the admin; Folio turns them into fast, accessible, search-friendly HTML on the server. No chart library, no client JavaScript, no pasted HTML.

Folio is a general EmDash plugin, made for every EmDash site, whatever it publishes: a blog, a docs site, a news site, a review site or a shop's journal. Nothing in it is tied to one site; anything a site may want differently is an option or a CSS variable.

![Folio charts: columns, line, before and after, and donut](docs/images/charts-1.png)

![Folio charts: funnel, heatmap, waterfall, and bars plus a line](docs/images/charts-2.png)

## Why Folio

Long articles need more than paragraphs, and the usual ways of adding the extras all cost something:

- **Pasted HTML** breaks when the theme changes, can't be checked, and is easy to get wrong.
- **Chart libraries** ship tens of kilobytes of JavaScript, draw nothing until the script runs, and often hide the numbers from search engines and screen readers.
- **Screenshots of charts** go stale, can't be read by crawlers or assistive technology, and blur on large screens.

Folio replaces all three with **editor blocks with fields**. The author picks a block from the slash menu and types or pastes the content; the site renders it.

## What you get

- **18 blocks** in the editor's slash menu, under "Folio".
- **14 chart types** in one chart block, drawn by Folio's own code from pasted data (CSV, tabs straight from a spreadsheet, or semicolons).
- **Server rendered HTML and SVG.** Every number is in the page source, so readers, search engines and AI crawlers see the content without running scripts. Nothing to hydrate, nothing to load late.
- **The finding first.** Each chart opens with its key figure and one sentence saying what it shows, and ends with its source, its data and a ready citation.
- **Accessible by default.** Each chart's finding is also its name for screen readers, and "Show the data" opens a table with every value. Tables keep real table markup.
- **Phone friendly.** Wide layouts stack where the column is narrow; a short table stays a table and a longer one becomes a card per row. Pages never scroll sideways.
- **Structured data from the same fields.** The steps block can produce HowTo markup, the FAQ block FAQPage markup and the review snapshot Review markup, so the schema always matches what is on the page.
- **Checks instead of surprises.** When pasted data doesn't fit a chart (a missing column, text where a number should be, too many slices), the block shows a short note saying why instead of drawing something misleading.
- **Themeable.** Every colour, radius and shadow is a `--folio-*` CSS variable; one rule restyles all blocks.
- **Tested.** Every layout rule is a pure function with unit tests; CI runs the tests and a type check on every change.

## The blocks

| Block | Type name | Use it for |
|---|---|---|
| TL;DR | `folioTldr` | The short version of an article, 3 to 5 points near the top |
| Steps | `folioSteps` | A numbered process; can also produce the page's HowTo markup |
| Checklist | `folioChecklist` | Things to do or check, or mistakes to avoid |
| Callout | `folioCallout` | A tip, a warning or a standout finding, set apart from the text |
| Metric cards | `folioMetrics` | 2 to 4 headline numbers with their source |
| Chart | `folioChart` | Any of the 14 chart types below |
| Table | `folioTable` | A comparison table from pasted rows, with an optional highlighted column |
| Cards | `folioCards` | 2 to 6 things of one kind side by side |
| Quote | `folioQuote` | Someone's own words, with who said them |
| Timeline | `folioTimeline` | Dated events in order |
| Pros and cons | `folioProsCons` | What's good and what's not, side by side |
| Verdict | `folioVerdict` | A stated pick, why, and the catch |
| Choose A or B | `folioChoose` | Who should pick each of two options |
| Who it's for | `folioAudience` | Who something suits and, always, who it doesn't |
| Review snapshot | `folioSnapshot` | A review's verdict card: score, key stats, score rows; produces Review markup |
| Sale calendar | `folioSaleCalendar` | Recurring sales or events whose next dates and status update by themselves every year |
| FAQ | `folioFaq` | Questions that open to their answers; can also produce the page's FAQPage markup |
| Call to action | `folioCta` | The reader's next step, with 1 to 3 buttons |

The longer text fields of these blocks (points, steps, table cells, answers and so on) take `**bold**` and `[links](/page)`. A link needs a path, a `#place` on the page or an `http(s)` address; anything else stays as typed.

## The chart types

| Chart | Shows |
|---|---|
| Bars | Amounts compared or ranked; grouped by series; values below zero diverge from a zero line |
| Columns | A few periods side by side with one highlighted, or grouped |
| Line | Change over time, up to 6 lines, with gaps for missing values |
| Area | A total over time, or up to 4 areas stacked |
| Stacked bars | Parts of a whole across groups, as totals or as 100% shares |
| Donut | Parts of one whole, up to 6 slices |
| Parts of one whole | The same as a single segmented bar, up to 6 parts |
| Before and after | Two values per row as a pair of bars, sorted by the change |
| Scatter | Two measures against each other, coloured by group |
| Histogram | How one set of values is spread, in equal round ranges |
| Heatmap | A grid shaded by value |
| Funnel | How many make it through each stage |
| Waterfall | Changes adding up to a total |
| Bars plus a line | Two measures with different units, each on its own axis |

Axes use round steps, text never shrinks on phones, and the room for labels and values is worked out from the text itself, so long names and figures never collide. Colours follow a colour-blind-safe palette after your accent colour. Hover or tap shows exact values, with CSS alone.

## Install

You need an EmDash site on `astro` 7.3 or later and `emdash` 1.4 or later. No site yet? `npm create emdash@latest` makes one. Folio ships its TypeScript and Astro source, which your site's Astro build compiles, so it has no build step of its own.

**1. Add the package.** In your site's folder, install a release tag from GitHub:

```sh
npm install github:couponzania/emdash-folio#v0.9.0
```

**2. Register it** in `astro.config.mjs`. Keep the database, storage and other options you already pass to `emdash()`, and add the `plugins` line:

```js
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";
import { folioPlugin } from "emdash-folio/plugin";

export default defineConfig({
  integrations: [
    emdash({
      // your database, storage and other options
      plugins: [folioPlugin()],
    }),
  ],
});
```

**3. Restart the dev server**, open an entry in the admin, and type `/` in a rich text field. The blocks are listed under "Folio"; pick one and fill in its fields.

**4. Check the page.** Folio's blocks are drawn by EmDash's own `<PortableText>`, with their styles, so a page that already shows its rich text field needs no change:

```astro
---
import { PortableText } from "emdash/ui";
---
<PortableText value={entry.data.content} />
```

If a block is in the editor but not on the page, check that the page uses `PortableText` from `emdash/ui` and not another renderer, and that the entry is published.

### Try it first

The [demo](demo/README.md) is a small EmDash site with every block and chart type already filled in. It runs on your computer and needs no account:

```sh
git clone https://github.com/couponzania/emdash-folio.git
cd emdash-folio/demo
npm install
npm run setup
npm run dev
```

### Options

```js
folioPlugin({
  // Link prefixes that count as paid or affiliate links. A button or a link in
  // a block's text that starts with one gets rel="sponsored nofollow noopener noreferrer". Default: none.
  paidLinks: ["/go/", "https://"],

  // Your site's name, shown under each chart and in its citation. Default: none.
  brandName: "Example Journal",

  // The "Cite this chart" text. {brand}, {title} and {url} are filled in; false removes it.
  // Default: '{brand}, "{title}", {url}'. Set `site` in your Astro config for full addresses.
  citation: '{brand}, "{title}", {url}',

  // Number the charts on a page (Figure 1, Figure 2). Default: true.
  figureNumbers: true,

  // Source links under charts, metric cards and timelines: "any", only your "own" pages, or "none".
  // A source without a link is still named. Default: "any".
  sourceLinks: "any",
});
```

### Styling

Every colour, radius and shadow is a `--folio-*` variable, and every class starts with `folio-`. The defaults sit under `:where(.folio)`, so one plain rule in your own CSS overrides them:

```css
.folio {
  --folio-accent: #0b6bcb;     /* buttons, key figures, first chart series, highlights */
  --folio-text: #1d1d1f;
  --folio-surface: #ffffff;    /* card backgrounds */
  --folio-border: #e0e0e0;
  --folio-radius: 8px;
  --folio-radius-lg: 14px;
}
```

The full list is at the top of `src/styles/folio.css`. For charts: `--folio-series-1` to `-6` are the series colours (the first is your accent) and `--folio-series-1-ink` to `-6-ink` the figures printed on them; `--folio-dim` is the columns that aren't highlighted, `--folio-past` the earlier of two values, `--folio-track` the empty part of a bar and `--folio-heat` the heatmap's hue. If your accent is very dark, set `--folio-heat` to a lighter colour so the figures on the heatmap stay readable. Folio needs no Tailwind or other CSS framework, and is designed for light themes.

### Structured data

Folio gives you the schema pieces; your site adds them to its own JSON-LD with the page's url, author and dates.

```ts
import { SNAPSHOT_TYPE, snapshotReview } from "emdash-folio/review-snapshot";
import { STEPS_TYPE, stepsHowTo } from "emdash-folio/steps";
import { FAQ_TYPE, faqPage } from "emdash-folio/faq";

const review = body.find((b) => b._type === SNAPSHOT_TYPE);
const reviewLd = review ? snapshotReview(review) : null; // itemReviewed, reviewRating, reviewBody

const steps = body.find((b) => b._type === STEPS_TYPE);
const howToLd = steps ? stepsHowTo(steps) : null; // name, totalTime, step[]

const faqLd = faqPage(body.filter((b) => b._type === FAQ_TYPE)); // mainEntity[], or null
```

Whether a search engine shows anything special for this markup is its own decision; Folio makes sure the markup is correct and matches the page.

## Versions

Folio follows semver; every release is a `v{version}` tag with notes in [CHANGELOG.md](CHANGELOG.md). Pin a tag in your `package.json` and move to a new one when you are ready.

## Working on Folio

```sh
npm install
npm test            # unit tests (Node's test runner)
npm run typecheck   # astro check
```

To see a change in a running site, use the [demo](demo/README.md).

- **No ties to any site.** Nothing in Folio imports from a host site; site differences are options or CSS variables. Folio uses only EmDash's public API.
- **Server rendered, no client script** unless a block truly needs one.
- **Schema from fields.** Structured data is built from a block's fields, never by reading HTML.
- **Tested.** Layout and validation rules live in `rules.ts` files with tests in `tests/`.
- **Versioned.** Every code change bumps the version in `package.json` and `FOLIO_VERSION` in `src/plugin.js` and adds a `CHANGELOG.md` entry; a test fails if they disagree.

Issues and pull requests are welcome.

## Who makes Folio

Folio is made by the people behind [CouponZania](https://couponzania.com), online coupons and promo codes, and [Topical Trend](https://topicaltrend.com), free online calculators, converters and developer tools.

## Licence

MIT. See [LICENSE](LICENSE).

## Block reference

Every field of every block, what it accepts, and what happens when the input does not fit.

### Sale calendar (`folioSaleCalendar`)

A brand's sales in calendar order. Each row stores a recurring window; the next dates and status are worked out for the site's calendar day (EmDash's timezone setting) when the page renders, so the table rolls into next year by itself.

| Field | Notes |
|---|---|
| Sale name | Required; a row without one is skipped. |
| Usually runs | `16 Jul to 31 Jul` (a fixed window; may cross new year, `20 Dec to 5 Jan`), `around 25 Dec` (always Expected, never Live), or `not regular: {text}` (shown as is; next dates read Not announced). Short forms `07-16..07-31`, `~12-25` and `none: {text}` also work. Anything else is shown as text, never guessed. |
| Best for | One short phrase under the name. |
| Link | Optional: `#anchor`, `/path` or `https://…`. Anything else is dropped. |

Status: **Live now** inside a fixed window, **Expected** before it (or for an "around" day), **Not announced** with no regular window. 29 Feb becomes 28 Feb outside leap years. Pages are cached for up to a day, so a status can lag by that much.

A wide column gets a table; a narrow one gets a card per sale, with no sideways scroll.

### Review snapshot (`folioSnapshot`)

The verdict card right after a review's intro. Its fields also make the page's Review markup (`snapshotReview()`, used by the site's `blog-schema.ts`), so the card and the schema always agree.

| Field | Notes |
|---|---|
| What is reviewed | The name in the Review markup (`itemReviewed.name`). No name, no Review markup. |
| It is a | Store, brand or company (`Organization`), Product, or Software or app (`SoftwareApplication`). |
| Verdict | One sentence that names the item; it stands alone if a search result lifts it. Also the Review's `reviewBody`. |
| Overall score | Out of 10, one decimal. Blank: the average of the score rows. Outside 0 to 10: ignored. |
| Key stats | 3 or 4 value and label pairs. A row missing either half is skipped. |
| Score rows | 2 to 4 criteria with a score out of 10 ("9.7" or "9.7/10"). The bars are drawn from the score. |
| Skip it if | A real, specific disqualifier from the review. |
| Checked, note | "November 2026", and an optional note such as "30 day money back". |
| Main button, second link | Optional label and link pairs (`#anchor`, `/path` or `https://…`). Links under a `paidLinks` prefix get `rel="sponsored nofollow noopener noreferrer"`. |

Review markup: `itemReviewed` (type and name), `reviewRating` (the overall score, best 10, worst 0) and `reviewBody`; the site adds the review's id, url, author, publisher and dates. Whether Google shows review stars is Google's call; don't promise them.

### Chart (`folioChart`)

Fourteen chart types from pasted data, drawn on the server by Folio itself (no chart library). Every chart shows its finding, with an optional key figure, note and source, a data table behind "Show the data" and a citation behind "Cite this chart".

| Field | Notes |
|---|---|
| Chart | **Bars** to compare or rank amounts (horizontal, so labels stay readable on phones; with any value below zero they diverge from a zero line), **Line** for change over time (the axis starts at zero unless every value sits above 40% of the highest), **Donut** or **Parts of one whole** (a single segmented bar) for parts of one whole (up to 6, no negatives). |
| More charts | **Columns** for a few periods (up to 12; a series column groups up to 4 side by side). **Stacked bars** for parts of a whole across groups (a series column, up to 6 parts; "Stacked bars show" picks totals or 100% shares). **Area** for a total over time (a series column stacks up to 4; every series needs a value at every point). **Before and after** for a pair of bars per row (a series column with exactly two values; rows sorted by the change). |
| Analysis charts | **Scatter** for two measures against each other (numbers in both columns; a series column colours the dots; at least 3 points). **Histogram** for how one column's values spread (no label column; equal round ranges, the bins field or an automatic count). **Heatmap** for a grid shaded by value (the x column across, the series column down; up to 12 by 20; empty cells blank). **Funnel** for stages people drop out of (up to 8, each with its share of the stage before). **Waterfall** for changes adding up to a total (each row is a change, the first usually the starting amount; a closing total bar; up to 12). **Bars plus a line** for two measures with different units (the value column as columns, the line column on its own right axis; up to 12). |
| Column to highlight | The last (default), the highest, or none. Columns without a series column only. |
| Stacked bars show | Totals (longer bars for bigger totals) or Shares (every bar 100%). Stacked bars only. |
| Column for the line, its unit | Bars plus a line only. |
| Unit along the bottom | Scatter only, e.g. `$` or `%`. |
| Number of ranges | Histogram only, 2 to 30. Blank: chosen from the number of values. |
| Label of the final bar | Waterfall only. Default "Total". |
| Title | Shown above the chart. |
| Key figure | Optional. The one number to remember, printed large beside the finding. |
| The finding | Required. One sentence saying what the chart shows; it is also the chart's name for screen readers. |
| Data | CSV, tab separated (pasted from a spreadsheet) or semicolon separated. The first row names the columns. Values may carry thousands separators, a leading currency sign or a trailing %. Up to 500 rows. |
| Column for the labels / along the bottom | The x column, matched without regard to case. On a line, numbers (years) are spaced by value, text evenly in row order. |
| Column of values | Must be numbers. Lines allow empty cells (a gap); bars and donuts don't. |
| Series column | Optional: up to 4 series for bars (grouped), 6 for lines. |
| Unit | `%`, a currency sign (`$`, `₹`, `€`, `£`, `¥`) or a word (`million`). |
| Note, source, source link | Under the chart. Every chart of real data should name its source and date. |

A chart that can't be drawn shows a short note saying why, and logs it. Layout comes from fixed formulas in `src/chart/` (nice axis ticks, bar widths, line positions on a 1000 by 1000 plot, donut arcs, and in `sizing.ts` the room each label needs), all tested. `tests/render.test.mjs` builds a page with every type.

### TL;DR (`folioTldr`)

The short version near the top of an article. **Title** (default "The short version") and **Points**, one per line (3 to 5; at most 10 are shown). A leading `-`, `*`, `•` or `1.` typed out of habit is removed.

### Steps (`folioSteps`)

A numbered process. **What the steps do** (the title), **Total time in minutes** (optional, whole minutes, shown as "about 2 minutes") and the **Steps** (a name and what to do; at least 2). Its fields also make the page's HowTo markup:

```ts
import { STEPS_TYPE, stepsHowTo } from "emdash-folio/steps";
const howTo = node ? stepsHowTo(node) : null; // @type HowTo, name, totalTime (PT2M), step[]
```

No title or fewer than 2 steps, no HowTo. Whether Google shows anything for HowTo is Google's call.

### Callout (`folioCallout`)

**Kind**: Tip (non obvious advice), Warning (a real risk) or Insight (a standout finding), each with its own colour and default title ("Tip", "Watch out", "What we found"). **Title** (optional) and **Text**.

### Metric cards (`folioMetrics`)

2 to 4 headline numbers in one strip. Each **card** has a number, what it is, and optional context; a card missing the number or the label is skipped. **Source** and **Source link** go under the strip. The numbers share one size, small enough that the longest never breaks mid word. Two across where the column is narrow.

### Timeline (`folioTimeline`)

Dated events, shown in the order typed (dates are shown as written, never sorted or guessed). Each **event** has a date and what happened, more detail, or both. **Note**, **Source** and **Source link** go under the events.

### Table (`folioTable`)

**Rows** pasted like chart data (CSV, tabs from a spreadsheet, or semicolons). The first row names the columns and the first column names the rows. 2 to 5 columns (keep to 4 unless every cell is very short) and up to 50 rows. **Column to highlight** marks one column as the pick. **Caption** goes under the table. Where the column is narrow, a table of up to 3 columns with short cells stays a table; in any other each row becomes a card with the column names beside or above the values, so nothing scrolls sideways. A table that can't be shown says why.

### Pros and cons (`folioProsCons`)

**Pros** and **Cons**, one per line (up to 20 each), with an optional title and headings (default "What's good" and "What's not"). Shown only when both lists have items.

### Verdict (`folioVerdict`)

A stated position for comparisons and best lists (reviews use the review snapshot): **Our pick** in one sentence (required), **Why**, and **The catch**. Optional label (default "Our verdict").

### Choose A or B (`folioChoose`)

Two lists side by side: each option's name ("Choose {name} if") and its reasons, one per line. Both sides need reasons.

### Who it's for (`folioAudience`)

**Good for** and **Not for** lists, one per line, with optional headings. The "not for" list is required: a block without it isn't shown.

### Checklist (`folioChecklist`)

**Kind**: To do (green ticks) or To avoid (red crosses). **Title** (optional) and **Items**, one per line, up to 20.

### Cards (`folioCards`)

2 to 6 things of one kind, two across and one where the column is narrow. Each **card** needs a name and its text; fewer than 2 complete cards, nothing is shown. **Title** is optional.

### Quote (`folioQuote`)

**The words** exactly as said (type the quote marks yourself; marks such as `**` are not read here), **Who said it** (required) and an optional **Role, place and date**.

### Call to action (`folioCta`)

**Title** and 1 to 3 **buttons** (words and a link: `#anchor`, `/path` or `https://…`), with an optional line above, text and line below. The first button is filled, the others outlined. Without a title or a working button it isn't shown. Links under a `paidLinks` prefix get `rel="sponsored nofollow noopener noreferrer"`.

### FAQ (`folioFaq`)

**Questions**, each with its answer; a blank line in an answer starts a new paragraph, and a row missing either half is left out. **Title** is optional. The answers are in the page source while closed. `faqPage(blocks)` from `emdash-folio/faq` builds one FAQPage from all of a page's FAQ blocks, or null without a question. Whether a search engine shows anything for it is its own decision.
