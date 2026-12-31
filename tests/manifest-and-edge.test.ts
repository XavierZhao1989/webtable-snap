import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  extractHtmlTables,
  extractRepeatingLists,
  toCsv,
  toTsv,
} from "../src/core/extractor";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_DIR = path.join(ROOT, "public");

function makeDoc(html: string): Document {
  return new DOMParser().parseFromString(html, "text/html");
}

describe("Chrome Web Store manifest & icon compliance", () => {
  it("uses MV3 with minimal permissions and no broad content_scripts", () => {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(PUBLIC_DIR, "manifest.json"), "utf8")
    );
    expect(manifest.manifest_version).toBe(3);
    expect(manifest.name.length).toBeLessThanOrEqual(45);
    expect(manifest.description.length).toBeLessThanOrEqual(132);
    expect(manifest.permissions).toEqual(["activeTab", "scripting"]);
    expect(manifest.host_permissions).toBeUndefined();
    expect(manifest.content_scripts).toBeUndefined();
  });

  it("ships matching RGBA PNG icons for every manifest icon size", () => {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(PUBLIC_DIR, "manifest.json"), "utf8")
    );
    const refs = [
      ...Object.entries(manifest.icons as Record<string, string>),
      ...Object.entries(manifest.action.default_icon as Record<string, string>),
    ];

    expect(refs.length).toBeGreaterThanOrEqual(6);
    for (const [sizeKey, relPath] of refs) {
      const expected = Number.parseInt(sizeKey, 10);
      const filePath = path.join(PUBLIC_DIR, relPath);
      expect(fs.existsSync(filePath), `${relPath} should exist`).toBe(true);
      const buf = fs.readFileSync(filePath);
      const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
      // PNG signature check
      expect(Array.from(buf.subarray(0, 8))).toEqual([
        0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      ]);
      // IHDR width, height, colorType (6 = RGBA)
      expect(view.getUint32(16, false)).toBe(expected);
      expect(view.getUint32(20, false)).toBe(expected);
      expect(buf[25]).toBe(6);
    }
  });
});

describe("Extractor edge cases", () => {
  it("sanitizes all four spreadsheet formula prefixes in CSV and TSV", () => {
    const rows = [
      ["Formula", "Value"],
      ["=SUM(A1:A2)", "+1+1"],
      ["-2+3", "@cmd"],
    ];
    expect(toCsv(rows, { sanitizeFormula: true })).toBe(
      "Formula,Value\n'=SUM(A1:A2),'+1+1\n'-2+3,'@cmd"
    );
    expect(toTsv(rows, true)).toBe(
      "Formula\tValue\n'=SUM(A1:A2)\t'+1+1\n'-2+3\t'@cmd"
    );
  });

  it("skips single-row layout tables but allows single-column tables with >= 3 rows", () => {
    const doc = makeDoc(`
      <table id="layout"><tr><td>Logo</td><td>Nav</td></tr></table>
      <table id="single-col">
        <tr><td>Alpha Item</td></tr>
        <tr><td>Beta Item</td></tr>
        <tr><td>Gamma Item</td></tr>
      </table>
    `);
    const tables = extractHtmlTables(doc);
    expect(tables).toHaveLength(1);
    expect(tables[0].rowCount).toBe(3);
    expect(tables[0].colCount).toBe(1);
  });

  it("ignores script, style, and svg noise inside repeating list cards", () => {
    const doc = makeDoc(`
      <div class="cards">
        <div class="card"><style>.x{}</style><script>1+1</script><svg><text>ICON</text></svg><h3>Alpha</h3><span>$10</span></div>
        <div class="card"><style>.x{}</style><script>1+1</script><svg><text>ICON</text></svg><h3>Beta</h3><span>$20</span></div>
        <div class="card"><style>.x{}</style><script>1+1</script><svg><text>ICON</text></svg><h3>Gamma</h3><span>$30</span></div>
      </div>
    `);
    const lists = extractRepeatingLists(doc);
    expect(lists).toHaveLength(1);
    expect(lists[0].rows).toEqual([
      ["Column 1", "Column 2"],
      ["Alpha", "$10"],
      ["Beta", "$20"],
      ["Gamma", "$30"],
    ]);
  });
});
