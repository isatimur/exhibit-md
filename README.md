# exhibit-md

[![CI](https://github.com/isatimur/exhibit-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/exhibit-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/exhibit-md)](https://github.com/isatimur/exhibit-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/exhibit-md/)

Give your agent the works in a show, get wall labels and a gallery guide to print.

![A wall label in the wall theme: artist, italic title, year, medium, size in centimetres and inches, credit and a short text](site/shots/wall-label.jpg)

exhibit-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/exhibit-md/

## What it does

- Turns the works in a show into one small JSON file, and the JSON into print-ready HTML.
- Prints **wall labels**: small tombstones, extended labels with a long text, section panels and a title wall.
- Prints a **gallery guide** booklet: cover, welcome, one page per room, a floor list and artist biographies. It ends on a multiple of four pages, ready to fold and staple.
- Prints a **price list** for art fairs, with a price and a status (available, reserved, sold) for each work.
- Follows museum practice on labels: artist, title in italics, date, medium, dimensions in centimetres and inches (converted, to the nearest eighth of an inch), credit line.
- Ships five themes, each with its own type and layout.
- Embeds your images into the HTML, so each printout is one file.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/exhibit-md
/plugin install exhibit-md@exhibit-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/exhibit-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/exhibit-md render show.json --mode labels
```

## Ask your agent

> Here are the twelve works for Harbour Light, with sizes, dates and the curator's texts. Make labels and a guide.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show one sample page in three themes, so you can pick one.
5. Render the labels, the guide or the price list, and open it for you to print.

The skill never invents dates, sizes, prices or names.

## Themes

| Theme | Look |
| --- | --- |
| `wall` | Gallery white, a tight geometric sans, one ochre arc. The default. |
| `salon` | Garamond on ivory, small capitals, a double gold frame. |
| `kunst` | Swiss grid: grotesk capitals, monospaced detail, cobalt blue. |
| `noir` | A near-black wall, a high-contrast serif and brass. |
| `fair` | Large italic serif over monospaced detail, one vermilion mark. |

![Wall theme guide cover](site/shots/wall-guide.jpg)

More in [skills/exhibit-md/references/themes.md](skills/exhibit-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/exhibit-md.mjs <command>`.

```text
exhibit-md validate <show.json>
exhibit-md render   <show.json> [--mode labels|guide|prices] [--theme wall|salon|kunst|noir|fair] [--paper a5|a4|letter] [--out file.html]
exhibit-md preview  <show.json> [--mode <mode>] [--themes a,b,c] [--out previews.html]
exhibit-md pdf      <file.html> [--out file.pdf]    # only when Playwright is installed
exhibit-md themes
```

Every printout needs one paper size. Labels print on A4 or US Letter. The guide defaults to A5. The price list defaults to A4.

The input format is in [skills/exhibit-md/references/schema.md](skills/exhibit-md/references/schema.md) and [schema/exhibit-md.schema.json](schema/exhibit-md.schema.json). The shows in [examples/](examples/) are invented, and their images are drawn abstracts.

## How the pages add up

- **Labels:** one title wall, one panel per section, 10 tombstones per sheet, 6 extended labels per sheet. A work with a `text` gets an extended label.
- **Guide:** cover, welcome, section pages (the first holds 5 works, later ones 8), floor list, artist pages (3 biographies each), notes pages to reach a multiple of four, back cover.
- **Price list:** 8 works per page.

## Develop

Run `npm install` once. It fetches [skill-kit](https://github.com/isatimur/skill-kit), which runs the checks below.

```bash
npm test             # engine, units, XSS, CLI and repo tests (node --test)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x mode x paper prints the expected pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
