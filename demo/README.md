# Folio demo

A small EmDash site that shows every Folio block and chart type, filled in with made-up content. Use it to try Folio before you install it, or to see a change to Folio in a running site.

## Run it

You need Node 22.18 or later. From this folder:

```sh
npm install
npm run setup   # makes the database and the two sample pages
npm run dev
```

Open http://localhost:4321. **Every block** shows the 18 blocks and **Every chart type** the 14 charts.

## Try the editor

EmDash prints a "Dev bypass" link in the terminal when it starts. It signs you in to the admin on your own computer without setting up an account, and works only with `npm run dev`. Open a page there and type `/` in its Content field to add a block, or select a block and press the pencil to change it.

## Files

| File | What it does |
|---|---|
| `astro.config.mjs` | Registers Folio, with two of its options set |
| `src/pages/[slug].astro` | Shows a page, and builds its structured data from the steps, FAQ and review snapshot blocks |
| `src/Page.astro` | The page frame, in plain CSS |
| `seed/make.mjs` | Writes `seed.json` from the sample blocks in Folio's tests |

## After changing Folio

The demo installs its own copy of Folio, as a real site would, so it doesn't see a change in `../src` by itself. Stop the server, then:

```sh
npm run folio   # copies Folio in again
npm run dev
```

`npm run setup` again puts the two sample pages back as they were. To start afresh, delete `data.db` first.
