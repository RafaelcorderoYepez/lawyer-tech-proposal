import jsPDF from "jspdf";

const NAVY: [number, number, number] = [0, 71, 171];
const SLATE: [number, number, number] = [71, 85, 105];
const BORDER: [number, number, number] = [203, 213, 225];
const MARGIN = 48;

/** Renderiza un documento Markdown simple (encabezados, listas, tablas, código) a PDF. */
export function downloadMarkdownPDF(markdown: string, opts: { title: string; subtitle: string; fileName: string }) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const contentW = pageW - MARGIN * 2;

  // Portada compacta
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageW, 120, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(opts.title, MARGIN, 60, { maxWidth: contentW });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(opts.subtitle, MARGIN, 84, { maxWidth: contentW });

  let y = 160;
  const nl = (h: number) => {
    if (y + h > pageH - 60) {
      doc.addPage();
      y = 60;
    }
  };
  const write = (text: string, size: number, style: "normal" | "bold", color: [number, number, number], indent = 0) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, contentW - indent) as string[];
    for (const line of lines) {
      nl(size * 1.5);
      doc.text(line, MARGIN + indent, y);
      y += size * 1.45;
    }
  };

  const lines = markdown.split("\n");
  let inCode = false;
  for (const raw of lines) {
    const line = raw.replace(/\*\*/g, "");
    if (line.trim().startsWith("```")) {
      inCode = !inCode;
      y += 4;
      continue;
    }
    if (inCode) {
      nl(14);
      doc.setFont("courier", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(...SLATE);
      doc.text(line || " ", MARGIN + 10, y);
      y += 11;
      continue;
    }
    if (!line.trim()) {
      y += 6;
      continue;
    }
    if (line.startsWith("### ")) write(line.slice(4), 11, "bold", NAVY);
    else if (line.startsWith("## ")) {
      y += 6;
      write(line.slice(3), 13, "bold", NAVY);
      nl(8);
      doc.setDrawColor(...BORDER);
      doc.line(MARGIN, y - 8, MARGIN + 40, y - 8);
    } else if (line.startsWith("# ")) {
      y += 4;
      write(line.slice(2), 16, "bold", NAVY);
    } else if (/^\|/.test(line)) {
      if (/^\|[\s\-|:]+\|$/.test(line.trim())) continue;
      const cells = line.split("|").slice(1, -1).map((c) => c.trim());
      write(cells.join("   ·   "), 9, "normal", SLATE, 8);
    } else if (/^\s*[-*] /.test(line)) {
      const indent = line.search(/\S/) > 1 ? 26 : 14;
      write("•  " + line.trim().slice(2), 10, "normal", [40, 45, 55], indent);
    } else if (line.startsWith("> ")) {
      write(line.slice(2), 9, "normal", SLATE, 10);
    } else {
      write(line, 10, "normal", [40, 45, 55]);
    }
  }

  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setDrawColor(...BORDER);
    doc.line(MARGIN, pageH - 46, pageW - MARGIN, pageH - 46);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...SLATE);
    doc.text("Documento confidencial · Datos tratados bajo Ley 19.628", MARGIN, pageH - 30);
    doc.text(`Página ${i} de ${total}`, pageW - MARGIN, pageH - 30, { align: "right" });
  }

  doc.save(opts.fileName);
}
