# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-14

First release.

### Added

- Agent skill `exhibit-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON file, validates it, shows theme previews and renders the pages.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Three modes. `labels` prints a title wall, section panels, tombstone labels and extended labels. `guide` prints a gallery guide booklet with a floor list and artist biographies, padded to a multiple of four pages. `prices` prints a price list for art fairs.
- Label hierarchy from museum practice, with dimensions in centimetres and inches (eighths of an inch, tested both ways).
- Five themes: `wall`, `salon`, `kunst`, `noir` and `fair`.
- Images embedded as data URIs, so each printout is one file.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Five invented example shows, including Arabic and Japanese-Russian-English ones, with drawn abstract images.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/exhibit-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/exhibit-md/releases/tag/v0.1.0
