import {
  extractAllStructures,
  type DatasetWithElement,
  type ExtractedDataset,
} from "../core/extractor";

const HIGHLIGHT_ATTR = "data-webtable-snap-highlight";
let cachedDatasets: DatasetWithElement[] = [];

function clearHighlight(): void {
  const prev = document.querySelectorAll(`[${HIGHLIGHT_ATTR}]`);
  prev.forEach((el) => {
    const htmlEl = el as HTMLElement;
    htmlEl.style.outline = htmlEl.dataset.wtsPrevOutline || "";
    htmlEl.style.outlineOffset = htmlEl.dataset.wtsPrevOutlineOffset || "";
    delete htmlEl.dataset.wtsPrevOutline;
    delete htmlEl.dataset.wtsPrevOutlineOffset;
    htmlEl.removeAttribute(HIGHLIGHT_ATTR);
  });
}

function highlightById(id: string): void {
  clearHighlight();
  const match = cachedDatasets.find((d) => d.id === id);
  if (!match) return;
  const htmlEl = match.element as HTMLElement;
  htmlEl.dataset.wtsPrevOutline = htmlEl.style.outline || "";
  htmlEl.dataset.wtsPrevOutlineOffset = htmlEl.style.outlineOffset || "";
  htmlEl.setAttribute(HIGHLIGHT_ATTR, "1");
  htmlEl.style.outline = "3px solid #2563eb";
  htmlEl.style.outlineOffset = "2px";
  match.element.scrollIntoView({ behavior: "smooth", block: "center" });
}

function stripElements(list: DatasetWithElement[]): ExtractedDataset[] {
  return list.map(({ element: _el, ...rest }) => rest);
}

const INSTALL_FLAG = "__WEBTABLE_SNAP_INSTALLED__";
const scope = globalThis as Record<string, unknown>;

if (!scope[INSTALL_FLAG]) {
  scope[INSTALL_FLAG] = true;
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || typeof message !== "object") return false;

    if (message.type === "SCAN_TABLES") {
      cachedDatasets = extractAllStructures(document);
      sendResponse({ ok: true, datasets: stripElements(cachedDatasets) });
      return true;
    }

    if (message.type === "HIGHLIGHT_TARGET" && typeof message.id === "string") {
      highlightById(message.id);
      sendResponse({ ok: true });
      return true;
    }

    if (message.type === "CLEAR_HIGHLIGHT") {
      clearHighlight();
      sendResponse({ ok: true });
      return true;
    }

    return false;
  });
}
