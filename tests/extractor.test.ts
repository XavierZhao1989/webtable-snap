import { describe, expect, it } from "vitest";
import {
  extractAllStructures,
  extractHtmlTables,
  extractRepeatingLists,
  toCsv,
  toJson,
  toMarkdown,
  toTsv,
} from "../src/core/extractor";

function makeDoc(html: string): Document {
  return new DOMParser().parseFromString(html, "text/html");
}

describe("WebTable Snap extractor", () => {
  it("extracts standard HTML tables and normalizes whitespace", () => {
    const doc = makeDoc(`
      <table>
        <thead><tr><th> Name </th><th>Price</th></tr></thead>
        <tbody>
          <tr><td>Widget   A</td><td>$12.50</td></tr>
          <tr><td>Widget B</td><td>$19.00</td></tr>
        </tbody>
      </table>
    `);

    const tables = extractHtmlTables(doc);
    expect(tables).toHaveLength(1);
    expect(tables[0].rowCount).toBe(3);
    expect(tables[0].colCount).toBe(2);
    expect(tables[0].rows).toEqual([
      ["Name", "Price"],
      ["Widget A", "$12.50"],
      ["Widget B", "$19.00"],
    ]);
  });

  it("handles colspan and uneven rows by padding columns", () => {
    const doc = makeDoc(`
      <table>
        <tr><th colspan="2">Summary</th></tr>
        <tr><td>Users</td><td>420</td></tr>
      </table>
    `);
    const tables = extractHtmlTables(doc);
    expect(tables[0].rows).toEqual([
      ["Summary", ""],
      ["Users", "420"],
    ]);
  });

  it("escapes CSV cells per RFC 4180 and optionally sanitizes formulas", () => {
    const rows = [
      ["Name", "Notes"],
      ['Alice "A"', "Line 1\nLine 2, fast"],
      ["=CMD()", "+SUM(A1:A2)"],
    ];
    expect(toCsv(rows)).toBe(
      'Name,Notes\n"Alice ""A""","Line 1\nLine 2, fast"\n=CMD(),+SUM(A1:A2)'
    );
    expect(toCsv(rows, { sanitizeFormula: true })).toContain("'=CMD(),'+SUM(A1:A2)");
    expect(toTsv([["A\tB", "C"]])).toBe('"A\tB"\tC');
  });

  it("escapes pipe characters in Markdown tables", () => {
    const md = toMarkdown([
      ["Plan", "Quota"],
      ["Pro | Team", "100 / mo"],
    ]);
    expect(md).toBe("| Plan | Quota |\n| --- | --- |\n| Pro \\| Team | 100 / mo |");
  });

  it("serializes rows to keyed JSON objects", () => {
    const json = toJson([
      ["Name", "Price"],
      ["Alpha", "$9"],
    ]);
    expect(JSON.parse(json)).toEqual([{ Name: "Alpha", Price: "$9" }]);
  });

  it("detects repeating card lists when there are >= 3 sibling items", () => {
    const doc = makeDoc(`
      <div class="product-grid">
        <div class="card"><h3>Keyboard</h3><span>$79</span></div>
        <div class="card"><h3>Mouse</h3><span>$49</span></div>
        <div class="card"><h3>Monitor</h3><span>$299</span></div>
      </div>
    `);
    const lists = extractRepeatingLists(doc);
    expect(lists).toHaveLength(1);
    expect(lists[0].kind).toBe("list");
    expect(lists[0].rows).toEqual([
      ["Column 1", "Column 2"],
      ["Keyboard", "$79"],
      ["Mouse", "$49"],
      ["Monitor", "$299"],
    ]);
  });

  it("returns empty array for empty or non-tabular pages", () => {
    const doc = makeDoc("<main><p>Just a blog paragraph.</p></main>");
    expect(extractAllStructures(doc)).toEqual([]);
  });
});
