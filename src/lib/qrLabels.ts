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

export type LabelSize = "small" | "large";

export interface QrLabel {
  url: string;
  lines: string[]; // printed under the code; empty = code only
}

const escapeHtml = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** The printed A4 sheet: 24 small (4×6) or 12 large (3×4) labels per page */
export const labelSheetHtml = (labels: QrLabel[], size: LabelSize) => {
  const [cols, rows, height, code] = size === "small" ? [4, 6, 46, 30] : [3, 4, 69, 48];
  const cells = labels
    .map((l) => {
      const lines = l.lines.map((t) => `<p>${escapeHtml(t)}</p>`).join("");
      return `<div class="l">${qrSvg(l.url)}${lines}</div>`;
    });
  // one block per A4 page; the page margin is 0 so the browser cannot add its date and address lines
  const pages: string[] = [];
  for (let i = 0; i < cells.length; i += cols * rows) pages.push(`<div class="s">${cells.slice(i, i + cols * rows).join("")}</div>`);
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>QR etiketler</title><style>
@page { size: A4; margin: 0; }
body { margin: 0; color: #000; font: 8pt Arial, sans-serif; }
.s { display: grid; grid-template-columns: repeat(${cols}, 1fr); grid-auto-rows: ${height}mm; padding: 8mm; break-after: page; }
.s:last-child { break-after: auto; }
.l { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
svg { width: ${code}mm; height: ${code}mm; flex: none; overflow: visible; }
p { margin: 1mm 2mm 0; line-height: 1.15; }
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
