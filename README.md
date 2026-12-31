# WebTable Snap: Table to CSV & Markdown

Extract HTML tables and repeating page lists into clean **CSV**, **TSV (spreadsheet paste)**, **Markdown**, or **JSON** in one click. Everything runs 100% locally in your browser with zero tracking and zero server uploads.

![WebTable Snap — HTML table detection and live hover highlight](store-assets/screenshot-1-table-highlight-1280x800.png)

![WebTable Snap — Repeating card list detection and Markdown export](store-assets/screenshot-2-list-export-1280x800.png)

## Features

- **Tables & Repeating Lists**: Detects standard `<table>` elements and repeating card/list grids even when a page has no `<table>` tag.
- **Live Page Highlight**: Hover any detected dataset in the popup to outline the exact block on the page before exporting.
- **One-Click Copy & Download**: Copy as CSV, TSV (for direct spreadsheet pasting), Markdown tables, or keyed JSON; download `.csv` (UTF-8 BOM) or `.json` files.
- **Safe CSV Option**: Prefixes spreadsheet formula triggers (`=`, `+`, `-`, `@`) when enabled to prevent CSV formula injection.
- **Minimal Permissions & Local Privacy**: Requests only `activeTab` and `scripting` on click—no always-on background injection, no analytics, no cookies, no external servers.
- **Bilingual UI**: Switch between English and 中文 in one click.

## Install Locally (Unpacked)

1. Build the extension or download `webtable-snap-v0.1.0.zip` from [Releases](https://github.com/XavierZhao1989/webtable-snap/releases).
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the `dist/` directory (or extracted ZIP folder).
4. Click the **WebTable Snap** icon on any webpage containing tables or repeating lists.

## Development

Requires Node.js 20+ and `pnpm`.

```bash
pnpm install
pnpm test
pnpm build
./scripts/package-cws.sh
```

`./scripts/package-cws.sh` runs unit tests, builds `dist/`, produces `webtable-snap-v<version>.zip` with `manifest.json` at the archive root, and verifies required files are present.

## Links

- **Privacy Policy**: [PRIVACY.md](PRIVACY.md) · [Hosted Page](https://xavierzhao1989.github.io/webtable-snap/privacy.html)
- **Chrome Web Store Listing Metadata**: [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md)
- **Support & Issues**: [GitHub Issues](https://github.com/XavierZhao1989/webtable-snap/issues)
- **License**: [MIT](LICENSE)
