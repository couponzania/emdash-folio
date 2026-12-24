// Sample content for every block except the chart: ordinary cases, then awkward ones.
const node = (_type: string, fields: Record<string, unknown>) => ({ _type, _key: `${_type}-${Object.keys(fields).length}`, ...fields });
type Node = ReturnType<typeof node>;

export const samples: Node[] = [
	node("folioTldr", { points: "The Business plan suits **most growing sites**.\nMoving a site takes about an hour, and [support will do it](/guides/move) for free.\nPrices rise after the first year." }),
	node("folioMetrics", {
		cards: [
			{ value: "88%", label: "Readers who finished the article", context: "in the last year" },
			{ value: "$12,400", label: "Raised for the library", context: "from 310 readers" },
			{ value: "4.2 million", label: "Pages read" },
			{ value: "31", label: "Countries" },
		],
		sourceName: "Reader survey, 2026",
		sourceLink: "https://example.com/survey",
	}),
	node("folioSteps", {
		title: "How to move your site",
		minutes: "45",
		steps: [
			{ name: "Copy your files", text: "Use the **Export** button, or [the command line](/guides/export)." },
			{ name: "Point your domain", text: "Change the two name servers at your registrar. It can take a few hours to reach everyone." },
			{ text: "Check every page" },
		],
	}),
	node("folioChecklist", { title: "Before you publish", items: "Read it once **out loud**.\nCheck every link.\nAdd a source to each chart." }),
	node("folioChecklist", { kind: "avoid", title: "Mistakes to avoid", items: "Changing the address of a page without a redirect.\nPictures without a description." }),
	node("folioCallout", { kind: "tip", text: "Sign in before you add items, so the [saved basket](/basket) follows you." }),
	node("folioCallout", { kind: "warning", text: "Cancelling ends your plan **the same day**, not at the end of the month." }),
	node("folioCallout", { kind: "insight", text: "Pages with a table near the top kept readers a third longer." }),
	node("folioTable", { data: "Plan,Starter,Business\nPrice,$9,$29\nSites,1,10\nStorage,10 GB,100 GB", pick: "Business", caption: "Prices checked **November 2026**." }),
	node("folioTable", {
		data: "Plan,Price,Sites,Support,Best for\n[Starter](/plans/starter),$9 a month,1,Email,A first blog\nBusiness,$29 a month,10,Email and chat,A growing shop\nAgency,$99 a month,Unlimited,Phone day and night,Many client sites",
	}),
	node("folioTimeline", {
		title: "How the journal grew",
		events: [
			{ date: "March 2019", title: "First issue", text: "Twelve pages, printed at home." },
			{ date: "2022", text: "The site passed **a million readers**." },
			{ date: "November 2025", title: "Weekly issues", text: "Every issue is now free to read." },
		],
		caption: "Dates in local time.",
		sourceName: "Journal archive",
		sourceLink: "/archive",
	}),
	node("folioCards", {
		title: "Three plans to know",
		cards: [
			{ title: "[Starter](/plans/starter)", text: "One site and email support. Enough for a first blog." },
			{ title: "Business", text: "Ten sites and **daily backups**, for a shop or a small team." },
			{ title: "Agency", text: "Any number of sites, with one bill and a login for each client." },
		],
	}),
	node("folioQuote", { text: "“We test every plan for a month before we recommend it.”", name: "Sam Lee", context: "Editor, Example Journal, March 2026" }),
	node("folioProsCons", { title: "The Business plan", pros: "Fastest page loads in our test\nFree site moves\n**Daily backups**, kept for a month", cons: "No monthly billing\nPhone support costs extra" }),
	node("folioVerdict", { pick: "Pick Business unless you run a single small site.", why: "It was the fastest in our test and the only one with **daily backups**.", catch: "The price doubles after the first year." }),
	node("folioChoose", { aName: "Starter", aReasons: "You have one site\nYou can restore your own backups", bName: "Business", bReasons: "You run a shop\nYou want someone to call when it breaks" }),
	node("folioAudience", { forList: "Small teams\nShops with up to 10,000 visits a day", notList: "Anyone who needs root access\nSites that must stay in one country" }),
	node("folioSnapshot", {
		itemName: "Example Host",
		verdict: "Example Host is the quickest plan we tested for a growing site.",
		stats: [
			{ value: "0.8 s", label: "Page load" },
			{ value: "99.98%", label: "Uptime" },
			{ value: "$29", label: "A month" },
		],
		scores: [
			{ label: "Speed", score: "9.4" },
			{ label: "Support", score: "8.5" },
			{ label: "Value for money", score: "7.9" },
		],
		skip: "you need [root access](/guides/root) or monthly billing.",
		checked: "November 2026",
		note: "30 day money back",
		ctaLabel: "See the plans",
		ctaLink: "/go/example-host",
		moreLabel: "Read the review",
		moreLink: "#review",
	}),
	node("folioFaq", {
		title: "Common questions",
		items: [
			{ question: "Can I change plans later?", answer: "Yes. The new price applies from your [next bill](/billing).\n\nMoving **down** a plan keeps your files." },
			{ question: "Is there a free trial?", answer: "Thirty days, without a card." },
		],
	}),
	node("folioCta", {
		eyebrow: "Before you go",
		title: "Get the next issue",
		text: "One email a week, with everything new.",
		buttons: [
			{ label: "Subscribe", link: "/newsletter" },
			{ label: "Read past issues", link: "/archive" },
		],
		note: "Unsubscribe at any time",
	}),
];

const LONG_WORD = "Donaudampfschifffahrtsgesellschaft";

export const awkward: Node[] = [
	node("folioMetrics", { cards: [{ value: "₹8,39,600Cr", label: "Sales" }, { value: "$1,234,567,890", label: "A very long label that has to wrap over several lines" }, { value: "WWWWWWWW", label: "Wide letters" }, { value: "7", label: "Short" }] }),
	node("folioMetrics", { cards: [{ value: "1", label: "Only one card" }] }),
	node("folioMetrics", { cards: [{ value: "12.78 billion", label: "One" }, { value: "三億二千万円", label: "Two" }, { value: "3", label: "Three" }] }),
	node("folioTable", { data: "Question,Answer\nHow long does delivery take?,Most orders arrive within three working days; islands and remote places can take up to a week.\nCan I return it?,Yes" }),
	node("folioTable", {
		data: "Plan,What you get,What it lacks\nStarter,One site with email support and a weekly backup that you restore yourself from the panel.,Chat\nBusiness,Ten sites,Phone support outside office hours unless you pay for the add on every month.",
		pick: "What you get",
	}),
	node("folioTable", { data: `Name,Value,Note\n${LONG_WORD},1,A\nB,2,${LONG_WORD}` }),
	node("folioTable", { data: "Month,2024,2025\nJanuary,\"1,204\",\"1,391\"\nSeptember,\"1,118\",\"12,402\"" }),
	node("folioTable", { data: "What we compared across all plans,Answer\nHow long a full copy of the site is kept for,Thirty days on every plan and a year on the largest one" }),
	node("folioTable", { data: "Only one column\nx" }),
	node("folioTimeline", { events: [{ date: "One", title: "A single event" }] }),
	node("folioSteps", { steps: [{ name: LONG_WORD.repeat(2) }, { name: "Second", text: "x".repeat(20) }] }),
	node("folioCards", { cards: [{ title: "A", text: "One" }, { title: LONG_WORD, text: LONG_WORD }] }),
	node("folioCta", { title: "Paid link", buttons: [{ label: "Buy it at a very long shop name with a long label", link: "/go/shop" }, { label: "Bad", link: "javascript:alert(1)" }] }),
	node("folioCallout", { text: "Not marks: 2 ** 3, array[0](x), [bad](javascript:alert(1)) and <script>alert(1)</script>." }),
	node("folioSnapshot", { itemName: "X", score: "10", stats: ["1", "22", "333", "4,444", "55,555"].map((value) => ({ value, label: `Stat ${value}` })) }),
];

/** Blocks that lack something they need: nothing is shown. */
export const empty: Node[] = [
	node("folioTldr", {}),
	node("folioSteps", { steps: [{ name: "One" }] }),
	node("folioChecklist", {}),
	node("folioCards", { cards: [{ title: "One", text: "Card" }] }),
	node("folioQuote", { text: "No name" }),
	node("folioCta", { title: "No button" }),
	node("folioFaq", { items: [{ question: "No answer" }] }),
	node("folioProsCons", { pros: "Only pros" }),
	node("folioVerdict", {}),
	node("folioCallout", {}),
	node("folioMetrics", {}),
	node("folioTimeline", {}),
];

const row = (name: string, when: string, bestFor = "", link = "") => ({ name, when, bestFor, link });
/** Shown as on 20 July 2026, so the page never changes. */
export const CALENDAR_DAY = { y: 2026, m: 7, d: 20 };
export const calendar = node("folioSaleCalendar", {
	rows: [row("Summer Sale", "16 Jul to 31 Jul", "Student laptops", "/sales/summer"), row("Black Friday", "20 Nov to 30 Nov", "Televisions"), row("Spring Fair", "not regular: Around the holidays (seen 2025)")],
});
