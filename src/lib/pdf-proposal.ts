import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export type AreaKey = "laboral" | "penal" | "civil" | "corporativo" | "tributario" | "inmobiliario" | "administrativo" | "compliance";
export type AddonKey = "pjud" | "contratos" | "fea" | "portal" | "ocr" | "chatbot" | "pii";

export interface ProposalInput {
  client: { estudio: string; socio: string; email: string; rut: string; abogados: string };
  selectedAreas: { key: AreaKey; label: string; diag: string }[];
  flagBase: boolean;
  flagAuto: boolean;
  selectedAddons: { key: AddonKey; label: string; uf: number }[];
  execNarrative: string[];
  maturityBottlenecks: string[];
  addonTech: Record<AddonKey, string>;
  baseUF: number;
  totalUF: number;
  ufClp: number;
}

// Navy / gold palette (RGB)
const NAVY: [number, number, number] = [15, 30, 60];
const NAVY_LIGHT: [number, number, number] = [30, 55, 100];
const GOLD: [number, number, number] = [178, 138, 62];
const MUTED: [number, number, number] = [100, 105, 115];
const BORDER: [number, number, number] = [220, 220, 225];

const MARGIN = 48;

export function generateProposalPDF(input: ProposalInput) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const contentW = pageW - MARGIN * 2;

  const today = new Date();
  const emission = today.toLocaleDateString("es-CL", { day: "2-digit", month: "long", year: "numeric" });
  const validity = new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000).toLocaleDateString("es-CL", { day: "2-digit", month: "long", year: "numeric" });
  const estudio = input.client.estudio || "Estudio Jurídico Cliente";

  // ========== PORTADA ==========
  // Fondo navy superior
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageW, 340, "F");
  // Franja gold
  doc.setFillColor(...GOLD);
  doc.rect(0, 340, pageW, 4, "F");

  // Kicker
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...GOLD);
  doc.text("LEGALTECH · CHILE", MARGIN, 90, { charSpace: 2 });

  // Título
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(255, 255, 255);
  const title = "Propuesta Comercial";
  doc.text(title, MARGIN, 140);
  doc.setFontSize(16);
  doc.setFont("helvetica", "normal");
  doc.text("Sitio Web & Automatización con IA Legal", MARGIN, 168);

  // Cliente card
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(MARGIN, 210, contentW, 100, 6, 6, "F");
  doc.setTextColor(...MUTED);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("PREPARADO PARA", MARGIN + 20, 232, { charSpace: 1 });
  doc.setFontSize(18);
  doc.setTextColor(...NAVY);
  doc.text(estudio, MARGIN + 20, 258);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...MUTED);
  const contactLine = [
    input.client.socio && `Socio: ${input.client.socio}`,
    input.client.email && input.client.email,
    input.client.rut && input.client.rut,
    input.client.abogados && `${input.client.abogados} abogados`,
  ].filter(Boolean).join("  ·  ");
  if (contactLine) doc.text(contactLine, MARGIN + 20, 278);

  // Meta emisión / validez
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("EMISIÓN", MARGIN, 380, { charSpace: 1 });
  doc.text("VÁLIDA HASTA", MARGIN + 180, 380, { charSpace: 1 });
  doc.text("INVERSIÓN TOTAL", pageW - MARGIN - 140, 380, { charSpace: 1 });
  doc.setTextColor(...NAVY);
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text(emission, MARGIN, 400);
  doc.text(validity, MARGIN + 180, 400);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...GOLD);
  doc.setFontSize(16);
  doc.text(`${input.totalUF} UF`, pageW - MARGIN - 140, 402);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text(`≈ $${(input.totalUF * input.ufClp).toLocaleString("es-CL")} CLP`, pageW - MARGIN - 140, 416);

  // Sello cumplimiento
  const sealY = 470;
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(1);
  doc.roundedRect(MARGIN, sealY, contentW, 60, 4, 4, "S");
  doc.setFillColor(...GOLD);
  doc.circle(MARGIN + 30, sealY + 30, 14, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("✓", MARGIN + 26, sealY + 35);
  doc.setTextColor(...NAVY);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Propuesta alineada con la normativa chilena", MARGIN + 60, sealY + 25);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text("Ley 21.719 (Protección de Datos) · Ley 19.799 (Firma Electrónica) · Ley 19.628 · Ley 20.393", MARGIN + 60, sealY + 42);

  // Índice
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...NAVY);
  doc.text("CONTENIDO", MARGIN, sealY + 100, { charSpace: 1 });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  const toc = [
    "1. Resumen Ejecutivo y Diagnóstico Operativo",
    "2. Alcance Técnico (PRD) — Sitio Base y Módulos",
    "3. Matriz de Cumplimiento Regulatorio Chileno",
    "4. Presupuesto Desglosado en UF",
    "5. Roadmap de Implementación",
  ];
  toc.forEach((t, i) => doc.text(t, MARGIN, sealY + 120 + i * 16));

  // ========== SECCIÓN 1 ==========
  doc.addPage();
  let y = sectionHeader(doc, "1", "Resumen Ejecutivo y Diagnóstico Operativo");
  y = paragraph(
    doc,
    `Esta propuesta describe la implementación de una plataforma web profesional y un conjunto de módulos de automatización con IA legal para ${estudio}, orientada a modernizar la operación del estudio, reducir cuellos de botella en la gestión de causas y garantizar el cumplimiento de la normativa chilena vigente.`,
    y
  );

  if (input.execNarrative.length > 0) {
    y = h2(doc, "Contexto estratégico", y + 8);
    input.execNarrative.forEach((p) => { y = bullet(doc, p, y); });
  }

  y = h2(doc, "Diagnóstico por áreas de práctica", y + 10);
  if (input.selectedAreas.length === 0) {
    y = paragraph(doc, "No se han seleccionado áreas de práctica específicas.", y);
  } else {
    input.selectedAreas.forEach((a) => {
      y = ensureSpace(doc, y, 60);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(...NAVY);
      doc.text(`· ${a.label}`, MARGIN, y);
      y += 14;
      y = paragraph(doc, a.diag, y, { indent: 12, size: 9.5 });
      y += 4;
    });
  }

  if (input.flagAuto) {
    y = h2(doc, "Diagnóstico de madurez digital legal", y + 6);
    y = paragraph(doc, "Cuellos de botella típicos detectados en estudios chilenos que este proyecto aborda directamente:", y);
    input.maturityBottlenecks.forEach((b) => { y = bullet(doc, b, y); });
  }

  // ========== SECCIÓN 2 ==========
  doc.addPage();
  y = sectionHeader(doc, "2", "Alcance Técnico (PRD)");

  if (input.flagBase) {
    y = h2(doc, `Sitio Web Base y Cumplimiento (${input.baseUF} UF)`, y);
    y = paragraph(doc, "Stack: React + SSR, CMS headless para blog y casos, integraciones con Google Maps y WhatsApp Business.", y);
    const baseSpecs: [string, string][] = [
      ["WCAG 2.1 AA", "Contraste, navegación por teclado, roles ARIA y widget de accesibilidad universal."],
      ["PII Guardrails", "Cifrado TLS 1.3 en tránsito y AES-256 en reposo para todos los datos capturados en formularios."],
      ["Ley 21.719", "Cláusulas informadas, registro auditable de consentimientos, gestión de derechos ARCOP y preparación para la Agencia de Protección de Datos Personales."],
      ["Ley 19.628", "Banner de cookies y política de privacidad conforme a la normativa vigente."],
      ["Estructura", "5 páginas core: Inicio, Socios, Áreas, Casos/Blog y Contacto."],
    ];
    y = specTable(doc, baseSpecs, y + 4);
  }

  if (input.flagAuto && input.selectedAddons.length > 0) {
    y = ensureSpace(doc, y + 10, 80);
    y = h2(doc, "Módulos de automatización e IA legal", y);
    const rows: [string, string][] = input.selectedAddons.map((a) => [`${a.label} (+${a.uf} UF)`, input.addonTech[a.key]]);
    y = specTable(doc, rows, y + 4);
  }

  // ========== SECCIÓN 3 ==========
  doc.addPage();
  y = sectionHeader(doc, "3", "Matriz de Cumplimiento Regulatorio Chileno");
  y = paragraph(doc, "Controles aplicados por el proyecto sobre cada eje normativo y de seguridad.", y);

  autoTable(doc, {
    startY: y + 6,
    margin: { left: MARGIN, right: MARGIN },
    head: [["Eje", "Marco / Estándar", "Control implementado", "Estado"]],
    body: [
      ["Protección de Datos", "Ley 21.719 · Ley 19.628", "Consentimientos auditables, DPO, derechos ARCOP, DPIA para tratamientos de alto riesgo.", "✓ Cubierto"],
      ["Seguridad de la información", "OWASP ASVS · ISO 27001 (buenas prácticas)", "TLS 1.3, AES-256 en reposo, MFA, RBAC, logging y pruebas de penetración pre go-live.", "✓ Cubierto"],
      ["PII / Confidencialidad", "Ley 21.719 · Secreto profesional", "PII Guardrails, anonimización, retención mínima, cifrado por campo en datos sensibles.", input.flagAuto && input.selectedAddons.some((a) => a.key === "pii") ? "✓ Cubierto" : "◐ Base"],
      ["Accesibilidad Universal", "WCAG 2.1 AA", "Contraste AA, foco visible, navegación por teclado, ARIA y widget de accesibilidad.", "✓ Cubierto"],
      ["Firma Electrónica", "Ley 19.799 (FEA/FES)", "Integración con proveedor acreditado, flujos multi-firmante y sello de tiempo.", input.flagAuto && input.selectedAddons.some((a) => a.key === "fea") ? "✓ Cubierto" : "○ Opcional"],
      ["Prevención de Delitos", "Ley 20.393", "Trazabilidad de documentos, controles de acceso y evidencia auditable.", "✓ Cubierto"],
      ["Gestión Judicial", "PJUD / Oficina Judicial Virtual", "Sincronización de causas, alertas de plazos y calendario procesal.", input.flagAuto && input.selectedAddons.some((a) => a.key === "pjud") ? "✓ Cubierto" : "○ Opcional"],
    ],
    styles: { font: "helvetica", fontSize: 9, cellPadding: 6, lineColor: BORDER, lineWidth: 0.5, textColor: [40, 40, 45] },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: "bold", fontSize: 9 },
    alternateRowStyles: { fillColor: [248, 249, 251] },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 100 }, 3: { cellWidth: 70, halign: "center" } },
  });

  // ========== SECCIÓN 4 ==========
  doc.addPage();
  y = sectionHeader(doc, "4", "Presupuesto Desglosado");
  y = paragraph(doc, `Valores expresados en Unidades de Fomento (UF). Conversión referencial: 1 UF ≈ $${input.ufClp.toLocaleString("es-CL")} CLP.`, y);

  const budgetRows: (string | number)[][] = [];
  if (input.flagBase) budgetRows.push(["Sitio Web Base & Cumplimiento Normativo", "Pilar obligatorio", `${input.baseUF} UF`]);
  if (input.flagAuto) input.selectedAddons.forEach((a) => budgetRows.push([a.label, "Add-on de automatización / IA", `${a.uf} UF`]));
  if (budgetRows.length === 0) budgetRows.push(["Sin módulos seleccionados", "—", "0 UF"]);

  autoTable(doc, {
    startY: y + 6,
    margin: { left: MARGIN, right: MARGIN },
    head: [["Ítem", "Categoría", "Valor"]],
    body: budgetRows,
    foot: [["", "TOTAL", `${input.totalUF} UF`]],
    styles: { font: "helvetica", fontSize: 10, cellPadding: 8, lineColor: BORDER, lineWidth: 0.5, textColor: [40, 40, 45] },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: "bold" },
    footStyles: { fillColor: GOLD, textColor: [255, 255, 255], fontStyle: "bold", fontSize: 11 },
    alternateRowStyles: { fillColor: [248, 249, 251] },
    columnStyles: { 2: { halign: "right", cellWidth: 90, fontStyle: "bold" }, 1: { cellWidth: 140, textColor: MUTED } },
  });

  const afterBudget = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 16;
  doc.setFillColor(248, 249, 251);
  doc.roundedRect(MARGIN, afterBudget, contentW, 56, 4, 4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...NAVY);
  doc.text("Equivalencia referencial", MARGIN + 14, afterBudget + 22);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  doc.text(
    `Total: ${input.totalUF} UF  ≈  $${(input.totalUF * input.ufClp).toLocaleString("es-CL")} CLP (valor UF referencial de la fecha de emisión).`,
    MARGIN + 14,
    afterBudget + 40
  );

  // ========== SECCIÓN 5 ==========
  doc.addPage();
  y = sectionHeader(doc, "5", "Roadmap de Implementación");
  y = paragraph(doc, "Plan de trabajo en 3 fases sobre un horizonte de 5 semanas de ejecución activa.", y);

  const addonsList = input.flagAuto && input.selectedAddons.length > 0
    ? input.selectedAddons.map((a) => a.key.toUpperCase()).join(", ")
    : "PJUD, FEA (Ley 19.799), OCR, Chatbot RAG (según selección final)";

  autoTable(doc, {
    startY: y + 6,
    margin: { left: MARGIN, right: MARGIN },
    head: [["Fase", "Semanas", "Entregables"]],
    body: [
      ["Fase 1 · Fundaciones", "1–2", "Diseño UX/UI, setup del stack, accesibilidad WCAG 2.1 AA e implementación del marco de cumplimiento Ley 21.719 (consentimientos, PII guardrails, políticas de privacidad y cookies)."],
      ["Fase 2 · Add-ons", "3–4", `Implementación de módulos de automatización e IA legal: ${addonsList}.`],
      ["Fase 3 · Endurecimiento & Go-live", "5", "Pruebas de penetración (OWASP), pruebas de carga, capacitación al equipo del estudio, documentación técnica y operativa, y puesta en producción."],
    ],
    styles: { font: "helvetica", fontSize: 10, cellPadding: 8, lineColor: BORDER, lineWidth: 0.5, textColor: [40, 40, 45], valign: "top" },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: "bold" },
    alternateRowStyles: { fillColor: [248, 249, 251] },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 130, textColor: NAVY }, 1: { cellWidth: 60, halign: "center" } },
  });

  const afterRoadmap = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 20;
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.8);
  doc.line(MARGIN, afterRoadmap, MARGIN + 60, afterRoadmap);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text("Próximos pasos", MARGIN, afterRoadmap + 20);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  const next = "Aceptación formal de la propuesta, firma del contrato de servicios profesionales (FEA opcional), kick-off del proyecto y calendarización de sesiones de discovery con el equipo del estudio.";
  const nextLines = doc.splitTextToSize(next, contentW);
  doc.text(nextLines, MARGIN, afterRoadmap + 38);

  // ========== FOOTERS y PAGINACIÓN ==========
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    // Línea superior de footer
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.5);
    doc.line(MARGIN, pageH - 46, pageW - MARGIN, pageH - 46);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(
      `Documento confidencial preparado para ${estudio}. Uso interno. Validez de la oferta: 15 días desde la emisión (${emission}).`,
      MARGIN,
      pageH - 32,
      { maxWidth: contentW - 80 }
    );
    doc.text(`Página ${i} de ${pageCount}`, pageW - MARGIN, pageH - 32, { align: "right" });
    doc.setTextColor(...GOLD);
    doc.setFontSize(7);
    doc.text("LEY 21.719 · LEY 19.799 · LEY 19.628 · LEY 20.393", MARGIN, pageH - 20, { charSpace: 1 });
  }

  const safe = (estudio || "estudio").replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  doc.save(`propuesta-${safe}-${today.toISOString().slice(0, 10)}.pdf`);
}

// ---------- helpers ----------

function sectionHeader(doc: jsPDF, num: string, title: string): number {
  const pageW = doc.internal.pageSize.getWidth();
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageW, 70, "F");
  doc.setFillColor(...GOLD);
  doc.rect(0, 70, pageW, 3, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...GOLD);
  doc.text(`SECCIÓN ${num}`, MARGIN, 32, { charSpace: 2 });
  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.text(title, MARGIN, 56);
  return 110;
}

function h2(doc: jsPDF, text: string, y: number): number {
  y = ensureSpace(doc, y, 30);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...NAVY);
  doc.text(text, MARGIN, y);
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.8);
  doc.line(MARGIN, y + 4, MARGIN + 30, y + 4);
  return y + 20;
}

function paragraph(doc: jsPDF, text: string, y: number, opts: { indent?: number; size?: number } = {}): number {
  const pageW = doc.internal.pageSize.getWidth();
  const indent = opts.indent ?? 0;
  const size = opts.size ?? 10;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(size);
  doc.setTextColor(60, 60, 65);
  const lines = doc.splitTextToSize(text, pageW - MARGIN * 2 - indent);
  const lineH = size * 1.35;
  for (const line of lines) {
    y = ensureSpace(doc, y, lineH + 4);
    doc.text(line, MARGIN + indent, y);
    y += lineH;
  }
  return y + 4;
}

function bullet(doc: jsPDF, text: string, y: number): number {
  const pageW = doc.internal.pageSize.getWidth();
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(60, 60, 65);
  const lines = doc.splitTextToSize(text, pageW - MARGIN * 2 - 16);
  y = ensureSpace(doc, y, lines.length * 13 + 4);
  doc.setFillColor(...GOLD);
  doc.circle(MARGIN + 4, y - 3, 1.8, "F");
  doc.text(lines, MARGIN + 14, y);
  return y + lines.length * 13 + 2;
}

function specTable(doc: jsPDF, rows: [string, string][], y: number): number {
  autoTable(doc, {
    startY: y,
    margin: { left: MARGIN, right: MARGIN },
    body: rows,
    styles: { font: "helvetica", fontSize: 9.5, cellPadding: 7, lineColor: BORDER, lineWidth: 0.5, textColor: [50, 50, 55], valign: "top" },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 150, textColor: NAVY, fillColor: [248, 249, 251] } },
  });
  return (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
}

function ensureSpace(doc: jsPDF, y: number, need: number): number {
  const pageH = doc.internal.pageSize.getHeight();
  if (y + need > pageH - 60) {
    doc.addPage();
    return 60;
  }
  return y;
}

// Re-export the palette so callers can align UI accents
export const PDF_COLORS = { NAVY, NAVY_LIGHT, GOLD, MUTED, BORDER };
