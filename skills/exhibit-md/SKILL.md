---
name: exhibit-md
description: "Turn the works in an exhibition into print-ready HTML: wall labels (tombstones, extended labels, section panels, a title wall), a gallery guide booklet with a floor list and artist biographies, or a price list for an art fair. Use when the user has a list of artworks and wants museum-style labels, a gallery guide, a handout for visitors, a checklist of works, or a price list for a booth."
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/exhibit-md/
  repository: https://github.com/isatimur/exhibit-md
---

# exhibit-md

Turn the user's show into pages to print: wall labels, a gallery guide, or a price list. Each output is one HTML file. The user opens it and prints it, or saves it as PDF.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/exhibit-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/exhibit-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/exhibit-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/exhibit-md.mjs`.

## Rules

- **The user's facts only.** Every title, date, size, medium, credit line, price and biography comes from the user. Ask for what is missing. Never invent a size, a year or a price.
- **The user's words.** Fix spelling and tidy lists. The claims and phrasing stay theirs, especially the long label texts.
- **Sizes as given.** Write each size in the unit the user gave (`cm` or `in`). The engine converts the other unit.
- **New files beside theirs.** Write the JSON and HTML as new files next to the user's notes. Their own files stay as they are.
- **The user's language.** Write the show in it and set `lang`, so Arabic, Hebrew, Persian and Urdu read right to left.
- **Images stay the user's.** Point `image` at the user's own files. Never fetch or draw an image for them.

## Workflow

### 1. Collect the show

Ask in one message for what you do not have yet:

- the title, the dates and the venue (all required);
- the works: artist, title, year, medium, size, credit line, and an optional long text for each;
- the rooms or sections, if the show has them, with a short intro for each;
- artist biographies, for the guide;
- prices and statuses, for a price list;
- which printout the user wants: wall labels, a guide, a price list, or all three.

If the user says "no questions", take the defaults: theme `wall`, mode `labels`, paper `a4`. Skip any field the user did not give. Say which defaults you took.

Done when: you have a title, dates, venue and at least one complete work, or the user chose the defaults.

### 2. Write the JSON

Write `show.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md). Put image files beside it, and name them in `image` relative to the JSON file.

Work with a `text` gets an extended label. Works without one get a tombstone.

Done when: `show.json` exists and holds every work the user gave you.

### 3. Validate

```bash
node "ENGINE" validate show.json
```

Fix every error and run it again. Read the warnings too: an artist missing from `artists` prints no biography, and a price list with no prices is empty.

Done when: validate reports no errors, and you have noted each warning for the report.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render one sample page in three themes and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview show.json --mode labels --out show-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

Done when: the user has picked a theme.

### 5. Render and open

Render each printout the user asked for.

```bash
node "ENGINE" render show.json --mode labels --theme wall --out show-labels.html
node "ENGINE" render show.json --mode guide  --theme wall --out show-guide.html
node "ENGINE" render show.json --mode prices --theme wall --out show-prices.html
```

Labels print on `a4` or `letter` (add `--paper letter`). The guide defaults to A5, an A5 booklet that always has a multiple of four pages, ready to fold and staple. The price list defaults to A4.

Open the files. To print: margins "None", "Background graphics" on, scale 100%. Cut the labels along the dashed lines.

`node "ENGINE" pdf show-labels.html --out show-labels.pdf` writes a PDF when Playwright is installed. If it is not, the command says so. Tell the user to print from the browser instead.

Done when: each HTML file the user asked for exists, and the command's page count matches what the user expects.

## Report back

Tell the user each output path, the theme, the paper and the page count, and any warnings. Keep it short.

## Troubleshooting

- **A label text looks small.** A long `text` shrinks to fit its label, down to half size. Shorten the text.
- **An image is missing.** The command stops and names the path. Image paths are relative to the JSON file.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.
- **`labels` refuses A5.** Labels need a full sheet. Use `--paper a4` or `--paper letter`.

## Related skills

When the job grows past exhibit-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/exhibit-md.

- `portfolio-md`, when the artist needs a portfolio: `/plugin install portfolio-md@artifacts`
- `sign-md`, when the gallery needs wayfinding signs: `/plugin install sign-md@artifacts`
- `poster-md`, when the show needs a poster: `/plugin install poster-md@artifacts`
