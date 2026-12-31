import {
  toCsv,
  toJson,
  toMarkdown,
  toTsv,
  type ExtractedDataset,
} from "../core/extractor";

type Lang = "en" | "zh";

const I18N: Record<Lang, Record<string, string>> = {
  en: {
    subtitle: "100% local table & list extractor",
    langBtn: "中文",
    scanning: "Scanning current tab…",
    restricted: "Cannot access chrome:// or extension pages. Open a regular website.",
    empty: "No HTML tables or repeating lists detected on this page.",
    found: "Found {n} dataset(s). Hover to highlight on page.",
    safeCsv: "Safe CSV",
    copyCsv: "Copy CSV",
    copyMd: "Copy Markdown",
    copyJson: "Copy JSON",
    copyTsv: "Copy TSV (Excel)",
    dlCsv: "Download .csv",
    dlJson: "Download .json",
    copied: "Copied {fmt} to clipboard!",
    downloaded: "Downloaded {file}",
    proTitle: "Pro (Coming Soon)",
    proDesc: "Multi-page auto-pagination & native .xlsx batch export",
    proBtn: "Notify Me",
    proNote: "Pro waitlist will open at launch ($9/mo or $29 lifetime).",
    meta: "{rows} rows × {cols} cols (showing first 5 rows)",
  },
  zh: {
    subtitle: "纯本地网页表格与列表提取",
    langBtn: "EN",
    scanning: "正在扫描当前标签页…",
    restricted: "无法读取 chrome:// 或浏览器内置页，请在普通网页使用。",
    empty: "当前页面未检测到标准表格或重复列表。",
    found: "检测到 {n} 个数据集，悬停可在页面高亮定位。",
    safeCsv: "防公式注入",
    copyCsv: "复制 CSV",
    copyMd: "复制 Markdown",
    copyJson: "复制 JSON",
    copyTsv: "复制 TSV (粘贴进 Excel)",
    dlCsv: "下载 .csv",
    dlJson: "下载 .json",
    copied: "已复制 {fmt} 到剪贴板！",
    downloaded: "已触发下载 {file}",
    proTitle: "Pro 版（即将上线）",
    proDesc: "支持自动翻页抓取与原生 .xlsx 批量导出",
    proBtn: "上线提醒",
    proNote: "Pro 版将在商店上线后开放（\$9/月 或 \$29 买断）。",
    meta: "{rows} 行 × {cols} 列（预览前 5 行）",
  },
};

let lang: Lang = navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
let datasets: ExtractedDataset[] = [];
let selectedId = "";
let activeTabId: number | null = null;

const el = <T extends HTMLElement>(id: string): T =>
  document.getElementById(id) as T;

function t(key: string, vars: Record<string, string | number> = {}): string {
  let msg = I18N[lang][key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    msg = msg.replace(`{${k}}`, String(v));
  }
  return msg;
}

function setStatus(text: string, isOk = false): void {
  const bar = el<HTMLDivElement>("statusBar");
  bar.textContent = text;
  bar.classList.toggle("ok", isOk);
}

function applyTranslations(): void {
  el("subtitle").textContent = t("subtitle");
  el("langToggle").textContent = t("langBtn");
  el("sanitizeLabel").textContent = t("safeCsv");
  el("copyCsvBtn").textContent = t("copyCsv");
  el("copyMdBtn").textContent = t("copyMd");
  el("copyJsonBtn").textContent = t("copyJson");
  el("copyTsvBtn").textContent = t("copyTsv");
  el("dlCsvBtn").textContent = t("dlCsv");
  el("dlJsonBtn").textContent = t("dlJson");
  el("proTitle").textContent = t("proTitle");
  el("proDesc").textContent = t("proDesc");
  el("proNotifyBtn").textContent = t("proBtn");
  renderPreview();
}

function getSelected(): ExtractedDataset | undefined {
  return datasets.find((d) => d.id === selectedId);
}

function renderList(): void {
  const container = el<HTMLDivElement>("datasetList");
  container.innerHTML = "";
  for (const ds of datasets) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `dataset-item${ds.id === selectedId ? " active" : ""}`;
    const labelSpan = document.createElement("span");
    labelSpan.textContent = ds.label;
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = `${ds.rowCount}×${ds.colCount}`;
    btn.append(labelSpan, badge);

    btn.addEventListener("mouseenter", () => {
      if (activeTabId !== null) {
        chrome.tabs.sendMessage(activeTabId, { type: "HIGHLIGHT_TARGET", id: ds.id }).catch(() => {});
      }
    });
    btn.addEventListener("click", () => {
      selectedId = ds.id;
      renderList();
      renderPreview();
    });
    container.appendChild(btn);
  }
}

function renderPreview(): void {
  const section = el<HTMLElement>("previewSection");
  const ds = getSelected();
  if (!ds) {
    section.classList.add("hidden");
    return;
  }
  section.classList.remove("hidden");
  el("previewMeta").textContent = t("meta", { rows: ds.rowCount, cols: ds.colCount });

  const table = el<HTMLTableElement>("previewTable");
  table.innerHTML = "";
  const previewRows = ds.rows.slice(0, 5);
  previewRows.forEach((row, rIdx) => {
    const tr = document.createElement("tr");
    row.slice(0, 8).forEach((cell) => {
      const td = document.createElement(rIdx === 0 ? "th" : "td");
      td.textContent = cell;
      td.title = cell;
      tr.appendChild(td);
    });
    table.appendChild(tr);
  });
}

async function scanActiveTab(): Promise<void> {
  setStatus(t("scanning"));
  datasets = [];
  selectedId = "";
  renderList();
  renderPreview();

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || (tab.url && !/^https?:\/\//i.test(tab.url))) {
    setStatus(t("restricted"));
    return;
  }
  activeTabId = tab.id;

  const sendScan = () =>
    chrome.tabs.sendMessage(tab.id!, { type: "SCAN_TABLES" }) as Promise<{
      ok: boolean;
      datasets: ExtractedDataset[];
    }>;

  let res: { ok: boolean; datasets: ExtractedDataset[] } | undefined;
  try {
    res = await sendScan();
  } catch {
    // Fallback: inject content script into already-open tab
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content.js"],
      });
      res = await sendScan();
    } catch {
      setStatus(t("restricted"));
      return;
    }
  }

  datasets = res?.datasets ?? [];
  if (datasets.length === 0) {
    setStatus(t("empty"));
  } else {
    selectedId = datasets[0].id;
    setStatus(t("found", { n: datasets.length }), true);
  }
  renderList();
  renderPreview();
}

async function copyFormatted(fmt: "CSV" | "Markdown" | "JSON" | "TSV"): Promise<void> {
  const ds = getSelected();
  if (!ds) return;
  const sanitize = el<HTMLInputElement>("sanitizeFormula").checked;
  let content = "";
  if (fmt === "CSV") content = toCsv(ds.rows, { sanitizeFormula: sanitize });
  if (fmt === "TSV") content = toTsv(ds.rows, sanitize);
  if (fmt === "Markdown") content = toMarkdown(ds.rows);
  if (fmt === "JSON") content = toJson(ds.rows);

  await navigator.clipboard.writeText(content);
  setStatus(t("copied", { fmt }), true);
}

function downloadFile(ext: "csv" | "json"): void {
  const ds = getSelected();
  if (!ds) return;
  const sanitize = el<HTMLInputElement>("sanitizeFormula").checked;
  const content =
    ext === "csv"
      ? "\uFEFF" + toCsv(ds.rows, { sanitizeFormula: sanitize })
      : toJson(ds.rows);
  const mime = ext === "csv" ? "text/csv;charset=utf-8" : "application/json;charset=utf-8";
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const filename = `${ds.id}.${ext}`;
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  setStatus(t("downloaded", { file: filename }), true);
}

document.addEventListener("DOMContentLoaded", () => {
  applyTranslations();
  el("langToggle").addEventListener("click", () => {
    lang = lang === "en" ? "zh" : "en";
    applyTranslations();
    if (datasets.length > 0) setStatus(t("found", { n: datasets.length }), true);
  });
  el("rescanBtn").addEventListener("click", () => void scanActiveTab());
  el("copyCsvBtn").addEventListener("click", () => void copyFormatted("CSV"));
  el("copyMdBtn").addEventListener("click", () => void copyFormatted("Markdown"));
  el("copyJsonBtn").addEventListener("click", () => void copyFormatted("JSON"));
  el("copyTsvBtn").addEventListener("click", () => void copyFormatted("TSV"));
  el("dlCsvBtn").addEventListener("click", () => downloadFile("csv"));
  el("dlJsonBtn").addEventListener("click", () => downloadFile("json"));
  el("proNotifyBtn").addEventListener("click", () => setStatus(t("proNote"), true));

  window.addEventListener("unload", () => {
    if (activeTabId !== null) {
      chrome.tabs.sendMessage(activeTabId, { type: "CLEAR_HIGHLIGHT" }).catch(() => {});
    }
  });

  void scanActiveTab();
});
