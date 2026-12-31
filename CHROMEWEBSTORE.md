# Chrome Web Store Listing — WebTable Snap: Table to CSV & Markdown

> Last Updated: 2026-12-31

## Store Listing

**Extension Name** [REQUIRED]
WebTable Snap: Table to CSV & Markdown

**Short Description** [REQUIRED]
Extract HTML tables and repeating page lists into CSV, Excel TSV, Markdown, or JSON in one click. 100% local, zero data uploaded.

**Detailed Description** [REQUIRED]
Extract HTML tables and repeating lists from any webpage into CSV, TSV, Markdown, or JSON in one click without leaving your browser.

FEATURES
• Detects standard HTML tables and repeating card or directory lists on the page
• Live hover highlight outlines the exact table or list block so you always export the right data
• Instant preview of the first rows and dimensions before copying or downloading
• One-click copy to CSV, TSV (for direct spreadsheet pasting), Markdown tables, or JSON
• Download UTF-8 BOM CSV files or JSON files directly to your computer
• Optional Safe CSV protection prefixes spreadsheet formula triggers (=, +, -, @)
• Bilingual interface with one-click switching between English and Chinese

HOW TO USE
1. Open a webpage containing a table or repeating list
2. Click the WebTable Snap icon in your browser toolbar
3. Hover detected datasets to highlight them on the page, then select the one you need
4. Click a Copy button or Download button to export the data

PRIVACY
WebTable Snap does not collect, store, or transmit any personal data, browsing history, or webpage content. All table detection and formatting happen entirely on your device inside the active tab only when you click the extension icon. There are no external servers, no analytics, and no account required.

PERMISSIONS
• Access the current tab on click — used only after you click the toolbar icon to detect, highlight, and preview tables or repeating lists on that page
• Inject the table detector on click — runs the local detector on the active tab without requesting always-on access to all websites

SUPPORT
Found a bug or have a suggestion? Open an issue at https://github.com/XavierZhao1989/webtable-snap/issues

Version 0.1.0 — Initial release with table & repeating list detection, live highlight, CSV/TSV/Markdown/JSON export, Safe CSV option, and English/Chinese UI.

**Category** [REQUIRED]
Productivity

**Single Purpose** [REQUIRED]
Extracts HTML tables and repeating lists from the active webpage into CSV, TSV, Markdown, or JSON locally when clicked.

**Primary Language** [REQUIRED]
English

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG (RGBA) | ✅ Ready | `store-assets/icon-128.png` |
| Screenshot 1 [REQUIRED] | 1280×800 PNG (24-bit, no alpha) | ✅ Ready | `store-assets/screenshot-1-table-highlight-1280x800.png` |
| Screenshot 2 [RECOMMENDED] | 1280×800 PNG (24-bit, no alpha) | ✅ Ready | `store-assets/screenshot-2-list-export-1280x800.png` |
| Small Promo Tile [RECOMMENDED] | 440×280 PNG (24-bit, no alpha) | ✅ Ready | `store-assets/promo-small-440x280.png` |
| Marquee Promo Tile | 1400×560 | ⬜ Not created | |

### Screenshot Notes
- `screenshot-1-table-highlight-1280x800.png`: Real extension popup paired with a benchmark table page showing the live `#2563eb` hover highlight outline and Safe CSV toggle.
- `screenshot-2-list-export-1280x800.png`: Real extension popup paired with a card-grid directory page (no `<table>` tags) showing live highlight, green copy confirmation, and actual Markdown clipboard output.
- `promo-small-440x280.png`: Brand icon, concise tagline, and unclipped real extension popup preview.

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `activeTab` | permissions | Grants temporary access solely to the currently active tab after the user clicks the WebTable Snap toolbar icon, so the extension can read and highlight tables or repeating lists on that page on demand. |
| `scripting` | permissions | Used strictly to inject the bundled local detector into the active tab when the user clicks the toolbar icon, avoiding always-on broad host permissions across websites. |

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No

| Data Type | Collected? | Transmitted Off-Device? | Purpose | Shared with Third Parties? |
|-----------|-----------|------------------------|---------|---------------------------|
| Personally identifiable info | No | No | — | No |
| Health info | No | No | — | No |
| Financial info | No | No | — | No |
| Authentication info | No | No | — | No |
| Personal communications | No | No | — | No |
| Location | No | No | — | No |
| Web history | No | No | — | No |
| User activity | No | No | — | No |
| Website content | No | No | Read locally in memory only on click; never stored or transmitted | No |

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL** [REQUIRED]
https://xavierzhao1989.github.io/webtable-snap/privacy.html

## Distribution

**Visibility**: Public
**Regions**: All regions

## Developer Info

**Publisher Name** [REQUIRED]
XavierZhao1989

**Contact Email** [REQUIRED]
<your-cws-publisher-email>

**Support URL / Email** [RECOMMENDED]
https://github.com/XavierZhao1989/webtable-snap/issues

**Homepage URL** [RECOMMENDED]
https://github.com/XavierZhao1989/webtable-snap

**Chrome Web Store Item ID**
`meiknkkehihkffanjmafjechcjfakjmn`

**Store Listing URL (live after approval)**
https://chromewebstore.google.com/detail/meiknkkehihkffanjmafjechcjfakjmn

## Package Archive

- Built via `./scripts/package-cws.sh`
- Archive: `webtable-snap-v0.1.0.zip` (available on GitHub Release `v0.1.0`)

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 0.1.0 | 2026-12-31 | Initial MV3 release with on-demand permissions, transparent icon set, verified E2E, and CWS store assets | Submitted (Pending Review) |

## Review Notes

### Known Issues / Limitations
- Restricted browser pages (such as `chrome://`, extension pages, or browser store pages) block script injection by Chrome policy; the popup shows a clear message when opened on those pages.
- The "Pro (Coming Soon)" footer in the popup is informational only and performs no network requests or payments in v0.1.0.
