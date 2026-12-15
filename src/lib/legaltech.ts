import { isOtherEntry, splitOthers } from "@/components/survey-kit";
// Dominio: Consultoría Tecnológica para Estudios de Abogados (Chile)

export type LeadStatus = "nuevo" | "revisado" | "enviado";

export interface Lead {
  id: string;
  createdAt: string;
  status: LeadStatus;
  contact: { nombre: string; email: string; telefono: string };
  firm: {
    estudio: string;
    razonSocial: string;
    direccion: string;
    telefono: string;
    horario: string;
    /** Propuesta de valor / concepto del negocio (entra al PRD del sitio). */
    propuestaValor?: string;
    publicos: string[];
  };
  digital: { dominio: string; correo: string; tono: string; paleta: string; tieneDominio?: boolean };
  scope?: { website: boolean; automation: boolean };
  areas: string[];
  areaOtra?: string;
  addons?: string[];
  /** Legado: leads antiguos guardaban una sola pasarela. */
  pasarela?: string;
  /** Pasarelas de pago de interés (selección múltiple; admite "Otros"). */
  pasarelas?: string[];
  /** Módulos de IA de interés (selección múltiple; admite "Otros"). */
  aiModules?: string[];
  bottlenecks: string[];
  features: string[];
  pricing?: PricingState;
  notes?: { pago: string; internas: string };
}

export interface LineItem {
  id: string;
  label: string;
  uf: number;
}

export interface PricingState {
  baseSitio: number;
  porArea: number;
  automatizacion: number;
  pasarela: number;
  iaJuris: number;
  portal: number;
  descuento: number; // %
  retainer: number; // % del total
  items: LineItem[];
}

export const UF_CLP = 39250;

export const PUBLICOS = ["Personas", "Pymes", "Startups", "Grandes Empresas", "ONGs"];
export const TONOS = [
  "Tradicional / Formal",
  "Moderno / Cercano",
  "Técnico / Experto",
  "Cálido / Consultivo",
];
export const PALETAS = [
  "Azul marino / Oro",
  "Gris pizarra / Azul corporativo",
  "Verde bosque / Beige",
  "Negro / Blanco editorial",
];

export const AREAS = [
  "Derecho Corporativo / M&A",
  "Litigios y Arbitrajes",
  "Derecho Laboral",
  "Inmobiliario / Tributario",
  "Propiedad Intelectual",
  "Familia / Civil",
  "Otra",
];

export const ADDONS = [
  "Agendamiento de Citas / Consultas",
  "Portal de clientes para ver estado de sus causas",
  "Calculadora / cotizador de honorarios",
  "Newsletter / Lead capture avanzado",
];

export const PASARELAS = ["Flow", "Webpay", "Mercado Pago", "Transbank"];

/** Módulos de IA que puede solicitar el estudio (UF por módulo; "ia" usa la tarifa `iaJuris`). */
export const AI_MODULES: { id: string; label: string; uf: number }[] = [
  { id: "ia-asistente", label: "Asistente virtual legal 24/7 (FAQ y calificación de consultas)", uf: 18 },
  { id: "ia", label: "Buscador / Asistente de IA para jurisprudencia interna", uf: 22 },
  { id: "ia-resumen", label: "Resumen automático de expedientes y escritos", uf: 16 },
  { id: "ia-redaccion", label: "Redacción asistida de contratos y escritos", uf: 18 },
  { id: "ia-ocr", label: "Clasificador IA de documentos (OCR)", uf: 14 },
];
export const AI_MODULE_OPTIONS = AI_MODULES.map((m) => m.label);

export const BASE_FEATURES = [
  "Formulario de contacto corporativo",
  "Integración directa con WhatsApp",
  "Ubicación e integración con Google Maps",
  "Widget de accesibilidad WCAG 2.1 AA",
];

export const BOTTLENECKS = [
  "Redacción manual de contratos",
  "Seguimiento manual de causas en el PJUD",
  "Cobranza de honorarios",
  "Gestión de expedientes en papel / Drive desorganizado",
  "Atención y calificación inicial de clientes",
];

export const FEATURES = [
  "Portal de clientes para ver estado de sus causas",
  "Agendamiento de citas / consultas",
  "Calculadora / Cotizador de honorarios",
  "Buscador / Asistente de IA para jurisprudencia interna",
  "Pasarela de pagos Webpay / Stripe",
];

export const DEFAULT_PRICING: Omit<PricingState, "items"> = {
  baseSitio: 25,
  porArea: 2,
  automatizacion: 18,
  pasarela: 8,
  iaJuris: 22,
  portal: 15,
  descuento: 0,
  retainer: 6,
};

/** Valor por defecto (UF) de cada ítem "Otros" marcado; el consultor lo edita en el motor. */
export const UF_OTROS = 10;

export function buildPricing(lead: Lead): PricingState {
  if (lead.pricing) return lead.pricing;
  const p = { ...DEFAULT_PRICING };
  const reg = (l: string[] | undefined) => (l ?? []).filter((x) => !isOtherEntry(x));
  const has = (needle: string) =>
    [...reg(lead.features), ...reg(lead.addons), lead.pasarela ?? ""].some((f) =>
      f.toLowerCase().includes(needle.toLowerCase()),
    );
  const areas = reg(lead.areas);
  const items: LineItem[] = [
    { id: "base", label: "Sitio Web Corporativo Base + Google Maps + Formulario", uf: p.baseSitio },
    { id: "areas", label: `Landings por área de práctica (${areas.length})`, uf: p.porArea * areas.length },
  ];
  const gateways = reg(lead.pasarelas?.length ? lead.pasarelas : lead.pasarela ? [lead.pasarela] : []);
  if (gateways.length > 0 || has("Pasarela"))
    items.push({ id: "pago", label: `Pasarela de pagos ${gateways.join(", ") || "Webpay / Stripe"}`, uf: p.pasarela });
  if (has("Agendamiento")) items.push({ id: "agenda", label: "Agendamiento de citas y consultas", uf: 6 });
  const ai = reg(lead.aiModules);
  AI_MODULES.filter((m) => ai.includes(m.label)).forEach((m) =>
    items.push({
      id: m.id,
      label: m.id === "ia" ? "Módulo IA Asistente Legal (jurisprudencia interna)" : `Módulo IA: ${m.label}`,
      uf: m.id === "ia" ? p.iaJuris : m.uf,
    }),
  );
  // Leads antiguos: el módulo de IA venía como add-on.
  if (lead.aiModules === undefined && has("Asistente de IA"))
    items.push({ id: "ia", label: "Módulo IA Asistente Legal (jurisprudencia interna)", uf: p.iaJuris });
  if (has("Portal")) items.push({ id: "portal", label: "Portal de clientes — estado de causas", uf: p.portal });
  if (has("Cotizador")) items.push({ id: "cotiz", label: "Calculadora / Cotizador de honorarios", uf: 5 });
  const bn = reg(lead.bottlenecks);
  if (bn.some((b) => b.includes("PJUD"))) items.push({ id: "pjud", label: "Automatización seguimiento de causas (PJUD)", uf: p.automatizacion });
  if (bn.some((b) => b.includes("contratos"))) items.push({ id: "docs", label: "Generación automática de contratos y escrituras", uf: 12 });
  /** Cada "Otros" marcado es una línea aparte, editable por el consultor. */
  const others = (cat: string, list: string[] | undefined) =>
    splitOthers(list ?? []).others.forEach((t, i) =>
      items.push({ id: `otro-${cat}-${i}`, label: `Otros (${cat}): ${t || "sin especificar"}`, uf: UF_OTROS }),
    );
  others("área de práctica", lead.areas);
  others("pasarela de pago", lead.pasarelas);
  others("módulo IA", lead.aiModules);
  others("add-on", lead.addons);
  others("funcionalidad", lead.features);
  others("automatización", lead.bottlenecks);
  return { ...p, items };
}

export function pricingTotals(p: PricingState) {
  const subtotal = p.items.reduce((s, i) => s + (Number(i.uf) || 0), 0);
  const total = subtotal * (1 - (Number(p.descuento) || 0) / 100);
  const retainer = total * ((Number(p.retainer) || 0) / 100);
  return { subtotal, total, retainer };
}

export const uf = (n: number) => `${n.toFixed(1)} UF`;
export const clp = (n: number) => `$${Math.round(n * UF_CLP).toLocaleString("es-CL")}`;

// ---------- almacenamiento local ----------
const KEY = "legaltech_leads_v1";

function seed(): Lead[] {
  const base: Array<[string, string, string, LeadStatus, number]> = [
    ["Estudio Vergara & Cía.", "María José Vergara", "mj@vergara.cl", "enviado", 12],
    ["Bufete Contreras Abogados", "Rodrigo Contreras", "rcontreras@bca.cl", "revisado", 9],
    ["Larraín Legal Partners", "Ignacio Larraín", "ilarrain@llp.cl", "revisado", 7],
    ["Silva & Fuentes Abogados", "Catalina Silva", "csilva@silvafuentes.cl", "nuevo", 6],
    ["Estudio Jurídico Andes", "Pablo Rojas", "projas@ejandes.cl", "nuevo", 5],
    ["Muñoz Tributario SpA", "Andrea Muñoz", "amunoz@munoztax.cl", "nuevo", 4],
    ["Bravo Litigios", "Sebastián Bravo", "sbravo@bravolitigios.cl", "nuevo", 3],
    ["Estudio Ossandón & Asoc.", "Francisca Ossandón", "fossandon@ossandon.cl", "nuevo", 3],
    ["Núñez Propiedad Intelectual", "Daniela Núñez", "dnunez@nunezpi.cl", "nuevo", 2],
    ["Herrera Laboral", "Cristián Herrera", "cherrera@herreralaboral.cl", "nuevo", 1],
    ["Estudio Pizarro Familia", "Valentina Pizarro", "vpizarro@pizarro.cl", "nuevo", 0],
  ];
  return base.map(([estudio, nombre, email, status, daysAgo], i) => ({
    id: `lead-${i + 1}`,
    createdAt: new Date(Date.now() - daysAgo * 86400000).toISOString(),
    status,
    contact: { nombre, email, telefono: `+56 9 ${5000 + i} ${1000 + i * 7}` },
    firm: {
      estudio,
      razonSocial: `${estudio} SpA`,
      direccion: "Av. Apoquindo 3000, Las Condes, Santiago",
      telefono: "+56 2 2345 6789",
      horario: "Lun a Vie, 09:00 – 18:00",
      publicos: [PUBLICOS[i % PUBLICOS.length], "Pymes"],
    },
    digital: {
      dominio: `www.${estudio.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 12)}.cl`,
      correo: email,
      tono: TONOS[i % TONOS.length],
      paleta: PALETAS[i % PALETAS.length],
    },
    areas: AREAS.filter((_, k) => (i + k) % 3 === 0),
    bottlenecks: BOTTLENECKS.filter((_, k) => (i + k) % 2 === 0),
    features: FEATURES.filter((_, k) => (i + k) % 2 === 1),
    notes: { pago: "50% pie a la firma, 50% contra entrega y aprobación de go-live.", internas: "" },
  }));
}

export function loadLeads(): Lead[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) {
      const s = seed();
      window.localStorage.setItem(KEY, JSON.stringify(s));
      return s;
    }
    return JSON.parse(raw) as Lead[];
  } catch {
    return seed();
  }
}

export function saveLeads(leads: Lead[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(leads));
}

export function upsertLead(lead: Lead) {
  const leads = loadLeads();
  const idx = leads.findIndex((l) => l.id === lead.id);
  if (idx >= 0) leads[idx] = lead;
  else leads.unshift(lead);
  saveLeads(leads);
}

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric" });

// ---------- generadores de entregables (Markdown) ----------

const list = (arr: string[]) => (arr.length ? arr.map((a) => `- ${a}`).join("\n") : "- (Sin selección)");

export function execSummaryMD(lead: Lead, p: PricingState): string {
  const t = pricingTotals(p);
  return `# 1. Resumen Ejecutivo — ${lead.firm.estudio}

**Contacto:** ${lead.contact.nombre} · ${lead.contact.email}
**Público objetivo:** ${lead.firm.publicos.join(", ") || "—"}
**Tono de marca:** ${lead.digital.tono}

## Estado actual
${lead.firm.estudio} opera con una presencia digital ${lead.digital.dominio ? `basada en ${lead.digital.dominio}` : "prácticamente inexistente"} y procesos internos con fuerte componente manual. El diagnóstico identifica ${lead.bottlenecks.length} cuellos de botella operativos que consumen horas facturables del equipo profesional.

## Cuellos de botella detectados
${list(lead.bottlenecks)}

## Oportunidades de digitalización
${list(lead.features)}

## Áreas de práctica a potenciar
${list(lead.areas)}

## Alcance recomendado
Implementación de un sitio web corporativo jurídico con landings por área de práctica, más los módulos de automatización priorizados según impacto en horas recuperadas. Inversión estimada: **${uf(t.total)}** (${clp(t.total)}), con retainer mensual de **${uf(t.retainer)}**.

> Tratamiento de datos conforme a Ley 19.628 y Ley 21.719. Firma electrónica bajo Ley 19.799.`;
}

export function websitePRDMD(lead: Lead, p: PricingState): string {
  return `# 2. Website & Portal PRD — ${lead.firm.estudio}

## Objetivo del producto
Sitio web corporativo + portal privado de seguimiento de causas para clientes del estudio.

## Propuesta de valor / concepto
${lead.firm.propuestaValor || "(Por definir con el cliente)"}

## Identidad
- Paleta: ${lead.digital.paleta}
- Tono de comunicación: ${lead.digital.tono}
- Dominio: ${lead.digital.dominio || "por definir"}

## Arquitectura de información
- Inicio (propuesta de valor, credenciales, CTA de consulta)
- Equipo / Socios
- Áreas de práctica (una landing por área):
${lead.areas.map((a) => `  - ${a}`).join("\n") || "  - (Por definir)"}
- Casos y publicaciones
- Contacto (formulario + Google Maps + WhatsApp Business)

## Portal de clientes
- Autenticación con MFA y roles (cliente, abogado, administrador)
- Estado de causas con línea de tiempo procesal y próximos hitos
- Repositorio documental cifrado (AES-256 en reposo, TLS 1.3 en tránsito)
- Notificaciones por email/WhatsApp ante movimientos relevantes

## Requisitos no funcionales
- Accesibilidad WCAG 2.1 AA
- Core Web Vitals en verde (LCP < 2.5s)
- SEO local por comuna y área de práctica
- Consentimientos auditables y derechos ARCOP (Ley 21.719)
- Registro de auditoría de accesos a expedientes (secreto profesional)

## Integraciones
${list(lead.features.filter((f) => !(lead.aiModules ?? []).includes(f)))}

## Módulos de IA
${list(lead.aiModules ?? [])}

## Presupuesto asociado
- Base sitio jurídico: ${uf(p.baseSitio)}
- Portal de clientes: ${uf(p.portal)}`;
}

export function automationBlueprintMD(lead: Lead, p: PricingState): string {
  return `# 3. Legal Automation Blueprint — ${lead.firm.estudio}

## Flujos priorizados

### A. Seguimiento de causas (PJUD)
\`\`\`text
Oficina Judicial Virtual → Robot de consulta (cron 3x/día)
   → Normalización de movimientos → Base de datos de causas
   → Regla de plazos → Alerta al abogado responsable
   → Publicación en Portal de Clientes
\`\`\`
Valor módulo: ${uf(p.automatizacion)}

### B. Generación automática de contratos y escrituras
\`\`\`text
Formulario de datos → Motor de plantillas (cláusulas por área)
   → Revisión del abogado → Firma electrónica (Ley 19.799, FES/FEA)
   → Archivo en expediente digital + registro de auditoría
\`\`\`

### C. Cobranza de honorarios
\`\`\`text
Hito facturable → Emisión DTE (SII) → Enlace de pago Webpay/Stripe
   → Recordatorios automáticos D+3 / D+10 / D+20 → Conciliación
\`\`\`
Valor pasarela: ${uf(p.pasarela)}

### D. Calificación inicial de clientes
\`\`\`text
Visitante web → Formulario / Chat → Scoring por área y urgencia
   → Asignación al abogado adecuado → Agendamiento automático
\`\`\`

### E. Asistente de IA sobre jurisprudencia interna
\`\`\`text
Escritos y fallos del estudio → OCR + chunking → Índice vectorial
   → Consulta en lenguaje natural → Respuesta con cita a fuente interna
\`\`\`
Valor módulo IA: ${uf(p.iaJuris)}

## Guardrails
- Anonimización de PII antes de cualquier procesamiento por IA
- Sin entrenamiento de modelos con datos de clientes
- Revisión humana obligatoria previa a la emisión de cualquier documento
- Retención mínima y borrado programado (Ley 21.719)

## Cuellos de botella cubiertos
${list(lead.bottlenecks)}`;
}

export function commercialProposalMD(lead: Lead, p: PricingState): string {
  const t = pricingTotals(p);
  const rows = p.items.map((i) => `| ${i.label} | ${uf(i.uf)} | ${clp(i.uf)} |`).join("\n");
  const wantsWeb = lead.scope?.website ?? true;
  const wantsAuto = lead.scope?.automation ?? lead.bottlenecks.length > 0;
  const areas = lead.areas.map((a) => (a === "Otra" && lead.areaOtra ? `Otra: ${lead.areaOtra}` : a));
  const addons = lead.addons ?? lead.features;

  return `# 4. Propuesta Comercial — ${lead.firm.estudio}

**Preparada para:** ${lead.contact.nombre} (${lead.contact.email})
**Teléfono de contacto:** ${lead.contact.telefono || "—"}
**Razón social:** ${lead.firm.razonSocial || "—"}
**Validez:** 15 días corridos desde la emisión.

## Alcance solicitado
| Módulo | Estado |
| --- | --- |
| Sitio Web Corporativo | ${wantsWeb ? "Solicitado" : "No solicitado"} |
| Automatización Operativa | ${wantsAuto ? "Solicitada" : "No solicitada"} |

## Datos del cliente
| Campo | Valor |
| --- | --- |
| Nombre del socio / abogado | ${lead.contact.nombre || "—"} |
| Email corporativo | ${lead.contact.email || "—"} |
| Teléfono de contacto | ${lead.contact.telefono || "—"} |
| Estudio / bufete | ${lead.firm.estudio || "—"} |
| Razón social | ${lead.firm.razonSocial || "—"} |
| Dirección | ${lead.firm.direccion || "—"} |
| Teléfono empresa | ${lead.firm.telefono || "—"} |
| Horario de atención | ${lead.firm.horario || "—"} |
| Propuesta de valor / concepto | ${lead.firm.propuestaValor || "—"} |
| Público objetivo | ${lead.firm.publicos.join(", ") || "—"} |
${wantsWeb ? `| ¿Tiene dominio registrado? | ${lead.digital.tieneDominio ? "Sí" : "No"} |
| Dominio | ${lead.digital.dominio || "Por registrar"} |
| Correo corporativo | ${lead.digital.correo || "—"} |
| Tono de marca | ${lead.digital.tono} |
| Paleta de colores | ${lead.digital.paleta} |
| Pasarelas de pago | ${(lead.pasarelas?.length ? lead.pasarelas : lead.pasarela ? [lead.pasarela] : []).join(", ") || "No definidas"} |` : ""}

${wantsWeb ? `## Áreas de práctica declaradas
${list(areas)}

## Features base incluidas por defecto en el Sitio Web Base
${list(BASE_FEATURES)}

## Add-ons avanzados seleccionados
${list(addons)}

## Módulos de IA solicitados
${list(lead.aiModules ?? [])}
` : ""}
${wantsAuto ? `## Cuellos de botella operativos declarados
${list(lead.bottlenecks)}
` : "> La propuesta se enfoca únicamente en el sitio web corporativo; no se incluyó automatización operativa.\n"}
## Desglose de servicios
| Ítem | UF | CLP referencial |
| --- | --- | --- |
${rows}

- Subtotal: **${uf(t.subtotal)}**
- Descuento aplicado: **${p.descuento}%**
- **Total proyecto: ${uf(t.total)} (${clp(t.total)})**
- Retainer mensual: **${uf(t.retainer)}/mes** (${clp(t.retainer)})

## Cronograma
| Fase | Semanas | Entregables |
| --- | --- | --- |
| 1. Discovery y diseño | 1–2 | UX/UI, arquitectura, marco de cumplimiento |
| 2. Desarrollo y automatización | 3–5 | Sitio, portal y flujos automatizados |
| 3. QA, capacitación y go-live | 6 | Pruebas OWASP, capacitación, puesta en producción |

## Condiciones comerciales
${lead.notes?.pago || "50% pie a la firma, 50% contra entrega."}

Valor UF referencial: $${UF_CLP.toLocaleString("es-CL")} CLP.
Cumplimiento: Ley 19.628, Ley 21.719, Ley 19.799 y Ley 20.393.`;
}
