# Show JSON

One show is one JSON object. The JSON Schema is in [../schema.json](../schema.json). Any field not listed here is an error.

## The show

| Field | Required | Limit | What it holds |
| --- | --- | --- | --- |
| `title` | yes | 120 characters | The exhibition title. |
| `dates` | yes | 80 | The run of the show, as it should print. |
| `venue` | yes | 120 | The gallery or space. |
| `works` | yes | 1 to 200 items | The works. See below. |
| `subtitle` | no | 160 | One line under the title. |
| `address` | no | 160 | Where the venue is. |
| `hours` | no | 160 | Opening hours. |
| `curator` | no | 120 | Printed as "Curated by ...". |
| `intro` | no | 1600 | The title wall text and the guide welcome. A blank line starts a paragraph. |
| `sections` | no | 12 items | Rooms or themes, in walking order. |
| `artists` | no | 60 items | Names, dates and biographies. |
| `theme` | no | | `wall` (default), `salon`, `kunst`, `noir` or `fair`. See [themes.md](themes.md). |
| `mode` | no | | `labels` (default), `guide` or `prices`. |
| `paper` | no | | `a5`, `a4` or `letter`. Default by mode: labels `a4`, guide `a5`, prices `a4`. Labels need `a4` or `letter`. |
| `lang` | no | | Language tag. Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. |

Headings such as "Welcome", "Floor list" and "Price list" print in English.

## `sections` items

| Field | Required | Limit | What it holds |
| --- | --- | --- | --- |
| `id` | yes | 40 | Lowercase letters, digits and hyphens. Works point to it with `section`. |
| `title` | yes | 100 | The room or theme title. |
| `room` | no | 60 | Where it is, such as "Gallery 2". |
| `intro` | no | 900 | The panel text. |

When the show has sections, every work needs a `section`. Works are numbered in walking order: by section, then by their order in the file. The same numbers print on the labels, in the guide and in the price list.

## `artists` items

| Field | Required | Limit | What it holds |
| --- | --- | --- | --- |
| `name` | yes | 100 | Must match `artist` on the works. |
| `born` | no | 40 | Printed as written, such as "b. 1971" or "1949 to 2019". |
| `bio` | no | 700 | Printed in the guide. Artists without a `bio` get no biography. |

## `works` items

| Field | Required | Limit | What it holds |
| --- | --- | --- | --- |
| `artist` | yes | 100 | The artist's name. |
| `title` | yes | 160 | Printed in italics. |
| `year` | yes | 40 | Such as "2024" or "c. 1990". |
| `medium` | yes | 160 | Such as "Oil on canvas". |
| `size` | no | | `{ "h": 60, "w": 80, "d": 5, "unit": "cm" }`. `h` and `w` are required, `d` is optional, `unit` is `cm` (default) or `in`. |
| `credit` | no | 200 | The credit line, such as "Courtesy of the artist". |
| `text` | no | 800 | A long label text. A work with `text` gets an extended label. |
| `image` | no | 240 | A path to `.svg`, `.png`, `.jpg`, `.webp` or `.gif`, relative to the JSON file. At most 6 MB. |
| `price` | no | 60 | Free text, printed as written. Used by the price list. |
| `status` | no | | `available`, `reserved` or `sold`. Used by the price list. |
| `section` | when sections exist | 40 | A section `id`. |

## Sizes

Give the numbers in the unit you have. The labels print both units, height first, then width, then depth: `60 × 80 cm (23 5/8 × 31 1/2 in)`. Inches round to the nearest eighth. Centimetres round to one decimal.

## Label order

Artist (with `born`), title in italics, year, medium, dimensions, credit line. A long `text` follows under a rule.

## Pages

- `labels`: a title wall, one panel per section, then sheets of 10 tombstones and sheets of 6 extended labels.
- `guide`: cover, welcome, section pages, floor list, artist pages, notes pages, back cover. Always a multiple of four pages.
- `prices`: 8 works per page.

Over-long text shrinks to fit its box, down to half size. `validate` fails on text over the limits.

## Example

```json
{
  "title": "Harbour Light",
  "dates": "12 April to 28 June 2027",
  "venue": "Northquay Gallery",
  "sections": [{ "id": "slack", "room": "Gallery 1", "title": "Slack Water", "intro": "The tide stops." }],
  "artists": [{ "name": "Halvard Lindqvist", "born": "b. 1971", "bio": "Paints in oil on linen." }],
  "works": [
    {
      "section": "slack",
      "artist": "Halvard Lindqvist",
      "title": "Slack Water, Eight O'Clock",
      "year": "2024",
      "medium": "Oil on linen",
      "size": { "h": 120, "w": 120 },
      "credit": "Courtesy of the artist",
      "image": "art/sun-arc-1.svg"
    }
  ],
  "theme": "wall",
  "mode": "labels"
}
```
