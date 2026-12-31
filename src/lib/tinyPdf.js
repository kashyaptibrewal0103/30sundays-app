// ─── A PDF, made on the phone ───
//
// The resort's documents come from the resort. Until those files are here, the
// prototype writes its own from what the page already knows, so that a tap on
// Download really does save a PDF. Text only: a title, headings, lines and
// bullets, on A4 pages.
//
// blocks: [{ h: "Heading" }, { p: "A paragraph" }, { li: ["one", "two"] }]
const W = 595, H = 842, M = 56;

// The built-in PDF fonts know Latin-1 only.
const clean = (t) => String(t).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[\u2013\u2014\u2212]/g, "-").replace(/₹/g, "Rs ").replace(/[^\x20-\x7E\xA0-\xFF]/g, "");
const esc = (t) => clean(t).replace(/[\\()]/g, (c) => `\\${c}`);

function wrap(text, size, width, bold) {
  const max = Math.floor(width / (size * (bold ? 0.56 : 0.5)));
  const out = [];
  let line = "";
  clean(text).split(/\s+/).forEach((w) => {
    if (line && `${line} ${w}`.length > max) { out.push(line); line = w; } else line = line ? `${line} ${w}` : w;
  });
  if (line) out.push(line);
  return out;
}

export function makePdf({ title, sub, blocks, foot }) {
  const pages = [];
  let ops = [];
  let y = H - M;
  const newPage = () => { if (ops.length) pages.push(ops); ops = []; y = H - M; };
  const put = (text, { size = 11, bold = false, x = M, color = "0.36 0.39 0.45", lead = 1.45 }) => {
    wrap(text, size, W - M - x, bold).forEach((l) => {
      if (y - size * lead < M + 20) newPage();
      y -= size * lead;
      ops.push(`BT /${bold ? "F2" : "F1"} ${size} Tf ${color} rg ${x} ${y.toFixed(1)} Td (${esc(l)}) Tj ET`);
    });
  };
  const DARK = "0.09 0.12 0.30";
  put(title, { size: 21, bold: true, color: DARK, lead: 1.25 });
  if (sub) { y -= 3; put(sub, { size: 11 }); }
  y -= 8;
  ops.push(`0.99 0 0.31 RG 2 w ${M} ${y.toFixed(1)} m ${M + 44} ${y.toFixed(1)} l S`);
  blocks.forEach((b) => {
    if (b.h) { if (y < M + 90) newPage(); y -= 16; put(b.h, { size: 13.5, bold: true, color: DARK }); y -= 2; }
    if (b.p) put(b.p, {});
    if (b.li) b.li.forEach((t) => { put(`\xB7  ${t}`, { x: M + 8 }); });
  });
  newPage();

  const objs = [];
  const add = (s) => { objs.push(s); return objs.length; };
  add("<< /Type /Catalog /Pages 2 0 R >>");
  add(""); // the page list, once the pages have numbers
  add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  const kids = pages.map((o, i) => {
    const s = [...o, `BT /F1 8.5 Tf 0.55 0.58 0.63 rg ${M} 34 Td (${esc(`${foot || ""}   ${i + 1} of ${pages.length}`)}) Tj ET`].join("\n");
    const c = add(`<< /Length ${s.length} >>\nstream\n${s}\nendstream`);
    return add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${c} 0 R >>`);
  });
  objs[1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(" ")}] /Count ${kids.length} >>`;
  let pdf = "%PDF-1.4\n";
  const at = objs.map((o, i) => { const p = pdf.length; pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; });
  const x = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${at.map((p) => `${String(p).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  return { bytes: Uint8Array.from(pdf, (c) => c.charCodeAt(0)), pages: pages.length };
}

export function savePdf(bytes, name) {
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
