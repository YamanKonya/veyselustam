import QRCode from "qrcode";

// QR labels are printed from their own empty document, never from the admin page:
// hidden elements of a page still end up in the PDF, and design programs (CorelDRAW)
// show them as stray objects. The sheet holds only the codes (and the optional text).

/** QR code as one filled vector shape, without a background rectangle or outlines,
 *  so it stays a single object that can be resized freely */
export const qrSvg = (text: string) => {
  const { size, data } = QRCode.create(text, { errorCorrectionLevel: "M" }).modules;
  let d = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!data[y * size + x]) continue;
      let w = 1;
      while (x + w < size && data[y * size + x + w]) w++;
      d += `M${x} ${y}h${w}v1h-${w}z`;
      x += w;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><path fill="#000" d="${d}"/></svg>`;
};

/** One label, in millimetres; the size of the box lid; two columns and nine rows fit on an A4 page */
export const LABEL = { width: 90, height: 32, code: 28, cols: 2, rows: 9 };

export interface QrLabel {
  url: string;
  lines: string[]; // printed to the right of the code; empty = code only
}

const escapeHtml = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** The printed A4 sheet: 18 labels of 90×32 mm per page, code on the left, text on the right */
export const labelSheetHtml = (labels: QrLabel[]) => {
  const { width, height, code, cols, rows } = LABEL;
  const cells = labels.map((l) => {
    const lines = l.lines.map((t) => `<p>${escapeHtml(t)}</p>`).join("");
    return `<div class="l">${qrSvg(l.url)}${lines ? `<div class="t">${lines}</div>` : ""}</div>`;
  });
  // one block per A4 page; the page margin is 0 so the browser cannot add its date and address lines
  const pages: string[] = [];
  for (let i = 0; i < cells.length; i += cols * rows) pages.push(`<div class="s">${cells.slice(i, i + cols * rows).join("")}</div>`);
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>QR etiketler</title><style>
@page { size: A4; margin: 0; }
body { margin: 0; color: #000; font: 9pt Arial, sans-serif; }
.s { display: grid; grid-template-columns: repeat(${cols}, ${width}mm); grid-auto-rows: ${height}mm; justify-content: center; padding-top: 4mm; break-after: page; }
.s:last-child { break-after: auto; }
.l { display: flex; align-items: center; justify-content: center; gap: 4mm; padding: 0 3mm; box-sizing: border-box; overflow: hidden; }
svg { width: ${code}mm; height: ${code}mm; flex: none; overflow: visible; }
.t { flex: 1; min-width: 0; overflow-wrap: break-word; }
p { margin: 0 0 1mm; line-height: 1.15; }
p:first-child { font-size: 13pt; font-weight: bold; }
</style></head><body>${pages.join("")}</body></html>`;
};

/** Opens the browser's print dialog for an HTML document, through a hidden frame */
export const printHtml = (html: string) => {
  document.getElementById("print-frame")?.remove();
  const frame = document.createElement("iframe");
  frame.id = "print-frame";
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  frame.onload = () => {
    frame.contentWindow?.focus();
    frame.contentWindow?.print();
  };
  frame.srcdoc = html;
  document.body.appendChild(frame);
};
