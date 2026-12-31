export type SourceKind = "table" | "list";

export interface ExtractedDataset {
  id: string;
  kind: SourceKind;
  label: string;
  rowCount: number;
  colCount: number;
  rows: string[][];
}

export interface DatasetWithElement extends ExtractedDataset {
  element: Element;
}

export interface CsvOptions {
  delimiter?: "," | "\t";
  sanitizeFormula?: boolean;
}

const FORMULA_PREFIX = /^[=+\-@]/;

export function normalizeCellText(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw.replace(/\s+/g, " ").trim();
}

function getRowCells(tr: Element): string[] {
  const cells = Array.from(tr.children).filter(
    (el) => el.tagName === "TH" || el.tagName === "TD"
  );
  const out: string[] = [];
  for (const cell of cells) {
    const text = normalizeCellText(cell.textContent);
    const colSpan = Math.max(1, Number.parseInt(cell.getAttribute("colspan") || "1", 10) || 1);
    out.push(text);
    for (let i = 1; i < colSpan; i += 1) {
      out.push("");
    }
  }
  return out;
}

function normalizeGrid(rows: string[][]): string[][] {
  const nonEmpty = rows.filter((r) => r.some((cell) => cell.length > 0));
  if (nonEmpty.length === 0) return [];
  const maxCols = Math.max(...nonEmpty.map((r) => r.length));
  if (maxCols === 0) return [];
  return nonEmpty.map((r) => {
    if (r.length === maxCols) return r;
    return [...r, ...Array(maxCols - r.length).fill("")];
  });
}

function summarizeLabel(kind: SourceKind, index: number, rows: string[][]): string {
  const prefix = kind === "table" ? `Table #${index + 1}` : `List #${index + 1}`;
  const headerSample = (rows[0] || [])
    .filter(Boolean)
    .slice(0, 3)
    .join(" · ");
  return headerSample ? `${prefix} (${headerSample.slice(0, 42)})` : prefix;
}

export function extractHtmlTables(doc: Document): DatasetWithElement[] {
  const tables = Array.from(doc.querySelectorAll("table"));
  const results: DatasetWithElement[] = [];

  for (const table of tables) {
    // Skip nested layout tables when they contain another table and have <= 1 data row
    const rawRows: string[][] = [];
    const directTrs = Array.from(table.querySelectorAll("tr")).filter(
      (tr) => tr.closest("table") === table
    );
    for (const tr of directTrs) {
      const cells = getRowCells(tr);
      if (cells.length > 0) rawRows.push(cells);
    }

    const rows = normalizeGrid(rawRows);
    if (rows.length < 2 || rows[0].length < 2) {
      // Allow single-column tables only if they have >= 3 rows
      if (!(rows.length >= 3 && rows[0].length >= 1)) continue;
    }

    const idx = results.length;
    results.push({
      id: `table-${idx}`,
      kind: "table",
      label: summarizeLabel("table", idx, rows),
      rowCount: rows.length,
      colCount: rows[0].length,
      rows,
      element: table,
    });
  }
  return results;
}

function signatureOfElement(el: Element): string {
  const tag = el.tagName.toLowerCase();
  const childTags = Array.from(el.children)
    .slice(0, 6)
    .map((c) => c.tagName.toLowerCase())
    .join(",");
  return `${tag}:${childTags}`;
}

function extractItemColumns(item: Element): string[] {
  const leafTexts: string[] = [];
  const walk = (node: Element) => {
    const children = Array.from(node.children);
    if (children.length === 0) {
      const txt = normalizeCellText(node.textContent);
      if (txt) leafTexts.push(txt);
      return;
    }
    for (const child of children) {
      const tagUpper = child.tagName.toUpperCase();
      if (tagUpper === "SCRIPT" || tagUpper === "STYLE" || tagUpper === "SVG") {
        continue;
      }
      walk(child);
    }
  };
  walk(item);

  if (leafTexts.length === 0) {
    const fallback = normalizeCellText(item.textContent);
    return fallback ? [fallback] : [];
  }
  return leafTexts.slice(0, 12);
}

export function extractRepeatingLists(doc: Document): DatasetWithElement[] {
  const candidates = Array.from(doc.querySelectorAll("ul, ol, div, section, main"));
  const results: DatasetWithElement[] = [];
  const seenContainers = new Set<Element>();

  for (const container of candidates) {
    if (container.closest("table") || seenContainers.has(container)) continue;
    const children = Array.from(container.children).filter(
      (c) => !["SCRIPT", "STYLE", "NOSCRIPT"].includes(c.tagName)
    );
    if (children.length < 3 || children.length > 500) continue;

    // Count dominant child structural signature
    const counts = new Map<string, Element[]>();
    for (const child of children) {
      const sig = signatureOfElement(child);
      const list = counts.get(sig) || [];
      list.push(child);
      counts.set(sig, list);
    }

    let bestGroup: Element[] = [];
    for (const group of counts.values()) {
      if (group.length > bestGroup.length) bestGroup = group;
    }
    if (bestGroup.length < 3) continue;

    const rawRows = bestGroup.map(extractItemColumns).filter((r) => r.length > 0);
    const rows = normalizeGrid(rawRows);
    if (rows.length < 3) continue;
    // Skip pure single-word nav bars unless items have >= 2 columns or substantial text
    const avgChars =
      rows.reduce((sum, r) => sum + r.join(" ").length, 0) / rows.length;
    if (rows[0].length === 1 && avgChars < 12) continue;

    seenContainers.add(container);
    const idx = results.length;
    const header = rows[0].map((_, colIdx) => `Column ${colIdx + 1}`);
    const withHeader = [header, ...rows];

    results.push({
      id: `list-${idx}`,
      kind: "list",
      label: summarizeLabel("list", idx, rows),
      rowCount: withHeader.length,
      colCount: withHeader[0].length,
      rows: withHeader,
      element: container,
    });
  }

  return results;
}

export function extractAllStructures(doc: Document): DatasetWithElement[] {
  const tables = extractHtmlTables(doc);
  const lists = extractRepeatingLists(doc);
  return [...tables, ...lists];
}

export function escapeCsvCell(value: string, options: CsvOptions = {}): string {
  const delimiter = options.delimiter ?? ",";
  let clean = value ?? "";
  if (options.sanitizeFormula && FORMULA_PREFIX.test(clean)) {
    clean = `'${clean}`;
  }
  const mustQuote =
    clean.includes('"') ||
    clean.includes("\n") ||
    clean.includes("\r") ||
    clean.includes(delimiter);
  if (!mustQuote) return clean;
  return `"${clean.replace(/"/g, '""')}"`;
}

export function toCsv(rows: string[][], options: CsvOptions = {}): string {
  const delimiter = options.delimiter ?? ",";
  return rows
    .map((row) => row.map((cell) => escapeCsvCell(cell, options)).join(delimiter))
    .join("\n");
}

export function toTsv(rows: string[][], sanitizeFormula = false): string {
  return toCsv(rows, { delimiter: "\t", sanitizeFormula });
}

function escapeMarkdownCell(cell: string): string {
  return (cell ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

export function toMarkdown(rows: string[][]): string {
  if (rows.length === 0) return "";
  const header = rows[0].map(escapeMarkdownCell);
  const separator = header.map(() => "---");
  const body = rows.slice(1).map((r) => r.map(escapeMarkdownCell));
  return [
    `| ${header.join(" | ")} |`,
    `| ${separator.join(" | ")} |`,
    ...body.map((r) => `| ${r.join(" | ")} |`),
  ].join("\n");
}

export function toJson(rows: string[][]): string {
  if (rows.length === 0) return "[]";
  if (rows.length === 1) return JSON.stringify(rows, null, 2);
  const headers = rows[0].map((h, i) => h || `column_${i + 1}`);
  const objects = rows.slice(1).map((row) => {
    const obj: Record<string, string> = {};
    headers.forEach((key, idx) => {
      obj[key] = row[idx] ?? "";
    });
    return obj;
  });
  return JSON.stringify(objects, null, 2);
}
