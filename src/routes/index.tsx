import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Scale, ShieldCheck, FileText, Sparkles, Gauge, Map, MessageSquare, Accessibility, Bot, PenLine, Files, Users, Search, Lock, ChevronRight, Download } from "lucide-react";
import { generateProposalPDF } from "@/lib/pdf-proposal";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Generador de Propuestas Web & Automatización | Estudios Jurídicos Chile" },
      { name: "description", content: "Herramienta para generar diagnóstico, PRD y propuesta comercial en PDF para estudios jurídicos chilenos. Cumplimiento Ley 21.719 y 19.799." },
      { property: "og:title", content: "Generador de Propuestas Web & Automatización | Estudios Jurídicos Chile" },
      { property: "og:description", content: "Herramienta para generar diagnóstico, PRD y propuesta comercial en PDF para estudios jurídicos chilenos. Cumplimiento Ley 21.719 y 19.799." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const UF_CLP = 39250;

type AreaKey = "laboral" | "penal" | "civil" | "corporativo" | "tributario" | "inmobiliario" | "administrativo" | "compliance";

const AREAS: { key: AreaKey; label: string; diag: string }[] = [
  { key: "laboral", label: "Derecho Laboral", diag: "Alto volumen de causas ante Juzgados del Trabajo; gestión intensiva de plazos de contestación y audiencias." },
  { key: "penal", label: "Derecho Penal / Delitos Económicos (Ley 20.393)", diag: "Necesidad de modelos de prevención de delitos y trazabilidad de evidencia sensible." },
  { key: "civil", label: "Derecho Civil y Familia", diag: "Gestión de causas en Juzgados Civiles y de Familia con múltiples audiencias y trámites en PJUD." },
  { key: "corporativo", label: "Corporativo, M&A y Pactos de Accionistas", diag: "Ensamblado recurrente de pactos, due diligence y data rooms confidenciales." },
  { key: "tributario", label: "Tributario (SII / TTA)", diag: "Reclamos ante TTA, requerimientos SII y plazos administrativos críticos." },
  { key: "inmobiliario", label: "Inmobiliario, Urbanístico y CBR", diag: "Estudios de títulos, inscripciones CBR y coordinación con DOM y notarías." },
  { key: "administrativo", label: "Administrativo / Licitaciones", diag: "Participación en Mercado Público y recursos ante Contraloría; alta carga documental." },
  { key: "compliance", label: "Compliance & Protección de Datos (Ley 21.719)", diag: "Implementación de programa de cumplimiento y DPO conforme a nueva Ley de Datos Personales." },
];

type AddonKey = "pjud" | "contratos" | "fea" | "portal" | "ocr" | "chatbot" | "pii";
const ADDONS: { key: AddonKey; label: string; uf: number; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "pjud", label: "Alertador y Sincronizador PJUD / Oficina Judicial Virtual", uf: 12, icon: Gauge },
  { key: "contratos", label: "Ensamblado Automático de Contratos y Escritos Tipo", uf: 10, icon: PenLine },
  { key: "fea", label: "Integración Firma Electrónica Avanzada FEA/FES (Ley 19.799)", uf: 8, icon: ShieldCheck },
  { key: "portal", label: "Portal Privado de Clientes / Seguimiento de Causas", uf: 15, icon: Users },
  { key: "ocr", label: "OCR Clasificador de Escrituras y Sentencias con IA", uf: 18, icon: Search },
  { key: "chatbot", label: "Chatbot Pre-calificador RAG de 1.ª Atención Legal 24/7", uf: 14, icon: Bot },
  { key: "pii", label: "PII Guardrails & Anonymizer para datos sensibles", uf: 10, icon: Lock },
];

const BASE_UF = 25;

function Index() {
  const [client, setClient] = useState({ estudio: "", socio: "", email: "", rut: "", abogados: "" });
  const [areas, setAreas] = useState<Record<AreaKey, boolean>>({
    laboral: true, penal: false, civil: false, corporativo: true, tributario: false, inmobiliario: false, administrativo: false, compliance: true,
  });
  const [flagBase, setFlagBase] = useState(true);
  const [flagAuto, setFlagAuto] = useState(true);
  const [addons, setAddons] = useState<Record<AddonKey, boolean>>({
    pjud: true, contratos: false, fea: true, portal: false, ocr: false, chatbot: false, pii: false,
  });

  const totalUF = useMemo(() => {
    let t = 0;
    if (flagBase) t += BASE_UF;
    if (flagAuto) ADDONS.forEach((a) => { if (addons[a.key]) t += a.uf; });
    return t;
  }, [flagBase, flagAuto, addons]);

  const totalCLP = totalUF * UF_CLP;
  const selectedAreas = AREAS.filter((a) => areas[a.key]);
  const selectedAddons = ADDONS.filter((a) => addons[a.key]);

  // Resumen ejecutivo adaptativo según áreas
  const execNarrative = useMemo(() => {
    const parts: string[] = [];
    const has = (k: AreaKey) => areas[k];
    if (has("penal") || has("corporativo")) {
      parts.push("Dado el foco en Penal Económico y Corporativo, el proyecto prioriza mitigación de riesgo reputacional, cumplimiento del Modelo de Prevención de Delitos (Ley 20.393) y manejo confidencial de carpetas de investigación y data rooms M&A.");
    }
    if (has("civil") || has("laboral")) {
      parts.push("Con práctica intensiva en Civil/Familia y Laboral, se prioriza reducir la carga documental, habilitar auto-atención de clientes (estado de causas, documentos) y automatizar seguimiento de plazos procesales en PJUD.");
    }
    if (has("tributario")) {
      parts.push("En Tributario (SII/TTA), la propuesta incorpora control de plazos administrativos críticos y trazabilidad de requerimientos y reclamos.");
    }
    if (has("inmobiliario")) {
      parts.push("Para Inmobiliario/CBR, se contempla estructura para estudios de títulos e integración con flujos notariales y de Conservador de Bienes Raíces.");
    }
    if (has("administrativo")) {
      parts.push("En Administrativo/Licitaciones, se prevé monitoreo de Mercado Público y gestión de recursos ante Contraloría.");
    }
    if (has("compliance")) {
      parts.push("El foco en Compliance & Protección de Datos exige alineación total con la Ley 21.719, registro de consentimientos y preparación ante la futura Agencia de Protección de Datos Personales.");
    }
    return parts;
  }, [areas]);
  const maturityBottlenecks = [
    "Revisión manual de expedientes en la Oficina Judicial Virtual (PJUD).",
    "Tiempos elevados de tipeo y transcripción manual de escritos, escrituras y sentencias.",
    "Riesgo recurrente de pérdida de plazos procesales por seguimiento en planillas.",
    "Firma presencial de documentos y contratos que podrían resolverse vía FEA (Ley 19.799).",
    "Atención de 1.ª línea a clientes concentrada en secretarias/abogados junior.",
  ];
  const ADDON_TECH: Record<AddonKey, string> = {
    pjud: "Scraping resiliente + API OJV (cuando disponible), colas de jobs, notificaciones push/email/WhatsApp y calendario de plazos con reglas procesales.",
    contratos: "Motor de plantillas con variables tipadas, cláusulas condicionales y control de versiones; exportación a DOCX/PDF con estilos del estudio.",
    fea: "Integración con proveedor acreditado FEA/FES (Ley 19.799), flujos multi-firmante, sellado de tiempo y verificación de integridad.",
    portal: "Portal privado con autenticación MFA, RBAC por rol (socio/asociado/cliente), timeline de causas y repositorio documental cifrado.",
    ocr: "OCR con modelos de visión por computador, clasificación automática de escrituras/sentencias, extracción de entidades (RUT, roles, fojas) y post-proceso NLP.",
    chatbot: "Chatbot RAG sobre base de datos vectorial con contenidos del estudio, guardrails legales (disclaimers, no asesoría), triage y derivación humana.",
    pii: "Detección y anonimización de PII (RUT, nombres, direcciones) en documentos e inputs; políticas de retención y cifrado en tránsito y reposo.",
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* HEADER */}
      <header className="border-b border-border bg-[var(--navy-deep)] text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-1 rounded-md bg-[var(--gold)]/15 p-2 ring-1 ring-[var(--gold)]/40">
                <Scale className="h-6 w-6 text-[var(--gold)]" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[var(--gold)]">Legaltech · Chile</p>
                <h1 className="mt-1 text-xl font-semibold leading-tight sm:text-2xl">
                  Generador de Propuestas Web & Automatización para Estudios Jurídicos
                </h1>
                <p className="mt-1 text-sm text-primary-foreground/70">
                  Diagnóstico · PRD · Presupuesto en UF · Exportable a PDF
                </p>
              </div>
            </div>
            <Badge className="w-fit gap-1.5 border-[var(--gold)]/50 bg-[var(--gold)]/10 px-3 py-1.5 text-[var(--gold)] hover:bg-[var(--gold)]/15">
              <ShieldCheck className="h-3.5 w-3.5" />
              Cumplimiento Ley 21.719 / 19.799
            </Badge>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-5">
          {/* CONFIG PANEL */}
          <section className="lg:col-span-3 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Users className="h-4 w-4 text-[var(--navy)]" /> Datos del Cliente
                </CardTitle>
                <CardDescription>Información base del estudio jurídico.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <Field label="Nombre del Estudio" value={client.estudio} onChange={(v) => setClient({ ...client, estudio: v })} placeholder="Ej: Vergara & Cía." />
                <Field label="Socio Principal" value={client.socio} onChange={(v) => setClient({ ...client, socio: v })} placeholder="Nombre completo" />
                <Field label="Email" type="email" value={client.email} onChange={(v) => setClient({ ...client, email: v })} placeholder="socio@estudio.cl" />
                <Field label="RUT / Teléfono" value={client.rut} onChange={(v) => setClient({ ...client, rut: v })} placeholder="76.xxx.xxx-x / +56 9" />
                <Field label="Cantidad de Abogados / Asociados" value={client.abogados} onChange={(v) => setClient({ ...client, abogados: v })} placeholder="Ej: 12" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <FileText className="h-4 w-4 text-[var(--navy)]" /> Áreas de Práctica
                </CardTitle>
                <CardDescription>No modifican el costo, pero personalizan el diagnóstico y el PRD.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                {AREAS.map((a) => (
                  <label key={a.key} className="flex cursor-pointer items-start gap-3 rounded-md border border-border bg-secondary/40 p-3 transition hover:border-[var(--gold)]/50 hover:bg-secondary">
                    <Checkbox checked={areas[a.key]} onCheckedChange={(v) => setAreas({ ...areas, [a.key]: !!v })} className="mt-0.5" />
                    <span className="text-sm font-medium leading-snug">{a.label}</span>
                  </label>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Módulos de la Propuesta</CardTitle>
                <CardDescription>Activa los componentes que se incluirán en el presupuesto.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FlagRow
                  title="Sitio Web Base & Cumplimiento Normativo"
                  subtitle="Pilar obligatorio del proyecto"
                  uf={25}
                  checked={flagBase}
                  onChange={setFlagBase}
                />
                <FlagRow
                  title="Módulo de Automatización Operativa e IA Legal"
                  subtitle="Opcional · desbloquea add-ons"
                  uf={null}
                  checked={flagAuto}
                  onChange={setFlagAuto}
                />

                {flagBase && (
                  <div className="rounded-lg border border-[var(--navy)]/15 bg-[var(--navy)]/[0.03] p-4">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--navy)]">Incluye · Sitio Web Base (25 UF)</p>
                    <ul className="grid gap-2 text-sm">
                      <IncludeItem icon={FileText}>5 Páginas Core: Inicio, Socios, Áreas, Casos/Blog, Contacto</IncludeItem>
                      <IncludeItem icon={Map}>Google Maps embebido para oficinas</IncludeItem>
                      <IncludeItem icon={MessageSquare}>WhatsApp Business integrado</IncludeItem>
                      <IncludeItem icon={Accessibility}>Widget de Accesibilidad WCAG 2.1 AA</IncludeItem>
                      <IncludeItem icon={ShieldCheck}>Banner y Política de Privacidad Ley 21.719 y 19.628</IncludeItem>
                    </ul>
                  </div>
                )}

                {flagAuto && (
                  <div className="rounded-lg border border-[var(--gold)]/30 bg-[var(--gold)]/[0.06] p-4">
                    <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--navy)]">
                      <Sparkles className="h-3.5 w-3.5 text-[var(--gold)]" /> Add-ons Operacionales & IA Legal
                    </p>
                    <div className="grid gap-2">
                      {ADDONS.map((a) => {
                        const Icon = a.icon;
                        return (
                          <label key={a.key} className="flex cursor-pointer items-center justify-between gap-3 rounded-md border border-border bg-card p-3 transition hover:border-[var(--gold)]/60">
                            <div className="flex items-start gap-3">
                              <Checkbox checked={addons[a.key]} onCheckedChange={(v) => setAddons({ ...addons, [a.key]: !!v })} className="mt-0.5" />
                              <div className="flex items-center gap-2">
                                <Icon className="h-4 w-4 text-[var(--navy)]" />
                                <span className="text-sm font-medium leading-snug">{a.label}</span>
                              </div>
                            </div>
                            <span className="shrink-0 rounded-md bg-[var(--navy)] px-2 py-0.5 text-xs font-semibold text-primary-foreground">+{a.uf} UF</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>

          {/* PREVIEW PANEL */}
          <aside className="lg:col-span-2">
            <div className="sticky top-6 space-y-4">
              <Card className="overflow-hidden border-[var(--navy)]/20">
                <div className="bg-gradient-to-br from-[var(--navy-deep)] to-[var(--navy)] p-5 text-primary-foreground">
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--gold)]">Inversión estimada</p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-4xl font-semibold tabular-nums">{totalUF}</span>
                    <span className="text-lg font-medium text-primary-foreground/80">UF</span>
                  </div>
                  <p className="mt-1 text-sm text-primary-foreground/70 tabular-nums">
                    ≈ ${totalCLP.toLocaleString("es-CL")} CLP
                  </p>
                  <p className="mt-1 text-[11px] text-primary-foreground/50">UF referencial ${UF_CLP.toLocaleString("es-CL")}</p>
                </div>

                <CardContent className="p-0">
                  <Tabs defaultValue="resumen" className="w-full">
                    <TabsList className="grid w-full grid-cols-4 rounded-none border-b border-border bg-secondary/50 p-0">
                      <TabsTrigger value="resumen" className="rounded-none text-xs">1. Resumen</TabsTrigger>
                      <TabsTrigger value="diag" className="rounded-none text-xs">2. Diagnóstico</TabsTrigger>
                      <TabsTrigger value="prd" className="rounded-none text-xs">3. PRD</TabsTrigger>
                      <TabsTrigger value="presu" className="rounded-none text-xs">4. Presupuesto</TabsTrigger>
                    </TabsList>

                    <TabsContent value="resumen" className="m-0 max-h-[520px] overflow-y-auto p-5 text-sm">
                      <h3 className="text-base font-semibold text-[var(--navy)]">Resumen Ejecutivo</h3>
                      <p className="mt-2 text-muted-foreground">
                        Propuesta para <b className="text-foreground">{client.estudio || "el estudio jurídico"}</b>{client.socio ? `, dirigida a ${client.socio}` : ""}. Se contempla la implementación de una plataforma web profesional en cumplimiento con la Ley 21.719 de Protección de Datos y la Ley 19.799 de Firma Electrónica.
                      </p>
                      {execNarrative.length > 0 && (
                        <div className="mt-3 space-y-2">
                          {execNarrative.map((p, i) => (
                            <p key={i} className="text-xs leading-relaxed text-muted-foreground border-l-2 border-[var(--gold)] pl-3">{p}</p>
                          ))}
                        </div>
                      )}
                      <ul className="mt-4 space-y-1.5 text-muted-foreground">
                        <li>· Áreas cubiertas: <b className="text-foreground">{selectedAreas.length}</b></li>
                        <li>· Módulo web base: <b className="text-foreground">{flagBase ? "Incluido" : "No incluido"}</b></li>
                        <li>· Automatización & IA: <b className="text-foreground">{flagAuto ? `${selectedAddons.length} add-ons` : "No incluido"}</b></li>
                        <li>· Inversión total: <b className="text-foreground">{totalUF} UF</b></li>
                      </ul>
                    </TabsContent>

                    <TabsContent value="diag" className="m-0 max-h-[520px] overflow-y-auto p-5 text-sm">
                      <h3 className="text-base font-semibold text-[var(--navy)]">Diagnóstico Operativo</h3>
                      {selectedAreas.length === 0 ? (
                        <p className="mt-2 text-muted-foreground">Selecciona áreas de práctica para generar el diagnóstico.</p>
                      ) : (
                        <ul className="mt-3 space-y-3">
                          {selectedAreas.map((a) => (
                            <li key={a.key} className="border-l-2 border-[var(--gold)] pl-3">
                              <p className="text-sm font-semibold text-foreground">{a.label}</p>
                              <p className="text-xs text-muted-foreground">{a.diag}</p>
                            </li>
                          ))}
                        </ul>
                      )}
                      {flagAuto && (
                        <div className="mt-5 rounded-md border border-[var(--gold)]/30 bg-[var(--gold)]/[0.06] p-3">
                          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--navy)]">
                            <Sparkles className="h-3.5 w-3.5 text-[var(--gold)]" /> Diagnóstico de Madurez Digital Legal
                          </p>
                          <p className="mt-2 text-xs text-muted-foreground">Cuellos de botella típicos detectados en estudios chilenos:</p>
                          <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                            {maturityBottlenecks.map((b, i) => (
                              <li key={i} className="flex items-start gap-1.5"><ChevronRight className="mt-0.5 h-3 w-3 shrink-0 text-[var(--gold)]" />{b}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="prd" className="m-0 max-h-[520px] overflow-y-auto p-5 text-sm">
                      <h3 className="text-base font-semibold text-[var(--navy)]">PRD Técnico</h3>
                      <div className="mt-3 space-y-4 text-muted-foreground">
                        {flagBase && (
                          <div>
                            <p className="font-semibold text-foreground">Sitio Web Base (25 UF)</p>
                            <p className="text-xs">Stack: React + SSR, CMS headless para blog/casos, integraciones Google Maps y WhatsApp Business.</p>
                            <ul className="mt-2 space-y-1 text-xs">
                              <li className="flex items-start gap-1.5"><ChevronRight className="mt-0.5 h-3 w-3 text-[var(--gold)]" /><span><b className="text-foreground">WCAG 2.1 AA:</b> contraste, navegación por teclado, ARIA y widget de accesibilidad universal.</span></li>
                              <li className="flex items-start gap-1.5"><ChevronRight className="mt-0.5 h-3 w-3 text-[var(--gold)]" /><span><b className="text-foreground">PII Guardrails:</b> cifrado TLS 1.3 en tránsito y AES-256 en reposo para datos de formularios.</span></li>
                              <li className="flex items-start gap-1.5"><ChevronRight className="mt-0.5 h-3 w-3 text-[var(--gold)]" /><span><b className="text-foreground">Ley 21.719:</b> cláusulas informadas, registro auditable de consentimientos, gestión de derechos ARCOP y preparación para la Agencia de Protección de Datos Personales.</span></li>
                              <li className="flex items-start gap-1.5"><ChevronRight className="mt-0.5 h-3 w-3 text-[var(--gold)]" /><span><b className="text-foreground">Ley 19.628:</b> banner de cookies y política de privacidad conformes.</span></li>
                            </ul>
                          </div>
                        )}
                        {flagAuto && selectedAddons.length > 0 && (
                          <div>
                            <p className="font-semibold text-foreground">Módulos de Automatización & IA Legal</p>
                            <ul className="mt-2 space-y-2 text-xs">
                              {selectedAddons.map((a) => (
                                <li key={a.key} className="rounded border border-border bg-secondary/40 p-2">
                                  <p className="font-semibold text-foreground">{a.label}</p>
                                  <p className="mt-0.5 text-muted-foreground">{ADDON_TECH[a.key]}</p>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {!flagBase && !flagAuto && <p>Activa al menos un módulo para generar el PRD.</p>}
                      </div>
                    </TabsContent>

                    <TabsContent value="presu" className="m-0 max-h-[520px] overflow-y-auto p-5 text-sm">
                      <h3 className="text-base font-semibold text-[var(--navy)]">Presupuesto & Roadmap</h3>
                      <div className="mt-3 space-y-2">
                        {flagBase && <LineItem label="Sitio Web Base & Cumplimiento" uf={25} />}
                        {flagAuto && selectedAddons.map((a) => <LineItem key={a.key} label={a.label} uf={a.uf} />)}
                        {totalUF === 0 && <p className="text-muted-foreground">Sin módulos seleccionados.</p>}
                      </div>
                      <Separator className="my-3" />
                      <div className="flex items-center justify-between text-sm font-semibold">
                        <span>Total</span>
                        <span className="tabular-nums text-[var(--navy)]">{totalUF} UF</span>
                      </div>
                      <div className="mt-4 space-y-2 text-xs">
                        <p className="font-semibold uppercase tracking-wider text-[var(--navy)]">Roadmap en Fases</p>
                        <div className="rounded-md border border-border bg-secondary/40 p-3">
                          <p className="font-semibold text-foreground">Fase 1 · Semanas 1–2</p>
                          <p className="text-muted-foreground">Diseño UX/UI, setup del stack, accesibilidad WCAG 2.1 AA e implementación del marco de cumplimiento Ley 21.719 (consentimientos, PII guardrails, políticas).</p>
                        </div>
                        <div className="rounded-md border border-border bg-secondary/40 p-3">
                          <p className="font-semibold text-foreground">Fase 2 · Semanas 3–4</p>
                          <p className="text-muted-foreground">
                            Implementación de add-ons {flagAuto && selectedAddons.length > 0 ? `seleccionados: ${selectedAddons.map((a) => a.key.toUpperCase()).join(", ")}` : "(PJUD, FEA Ley 19.799, OCR, Chatbot RAG según selección)"}.
                          </p>
                        </div>
                        <div className="rounded-md border border-border bg-secondary/40 p-3">
                          <p className="font-semibold text-foreground">Fase 3 · Semana 5</p>
                          <p className="text-muted-foreground">Pruebas de penetración (OWASP), pruebas de carga, capacitación al equipo del estudio, documentación y entrega (go-live).</p>
                        </div>
                      </div>
                    </TabsContent>

                  </Tabs>
                </CardContent>
              </Card>

              <Button
                size="lg"
                onClick={() => {
                  try {
                    generateProposalPDF({
                      client,
                      selectedAreas,
                      flagBase,
                      flagAuto,
                      selectedAddons,
                      execNarrative,
                      maturityBottlenecks,
                      addonTech: ADDON_TECH,
                      baseUF: BASE_UF,
                      totalUF,
                      ufClp: UF_CLP,
                    });
                    toast.success("Propuesta descargada", { description: "Revisa tu carpeta de descargas." });
                  } catch (err) {
                    console.error(err);
                    toast.error("No se pudo generar el PDF");
                  }
                }}
                className="w-full gap-2 bg-gradient-to-r from-[var(--navy-deep)] to-[var(--navy)] py-6 text-base font-semibold text-primary-foreground shadow-lg ring-1 ring-[var(--gold)]/40 transition hover:from-[var(--navy)] hover:to-[var(--navy-deep)] hover:ring-[var(--gold)]"
              >
                <Download className="h-5 w-5 text-[var(--gold)]" />
                Descargar Propuesta Comercial PDF
              </Button>
              <p className="text-center text-[11px] text-muted-foreground">
                PDF generado en tu navegador · Válido 15 días · Ley 21.719 y 19.799
              </p>
            </div>
          </aside>
        </div>
      </main>

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Legaltech Chile · Ley 21.719 · Ley 19.799 · Ley 19.628 · Ley 20.393
      </footer>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = "text" }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      <Input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

function FlagRow({ title, subtitle, uf, checked, onChange }: { title: string; subtitle: string; uf: number | null; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className={`flex items-center justify-between gap-4 rounded-lg border p-4 transition ${checked ? "border-[var(--navy)]/40 bg-[var(--navy)]/[0.04]" : "border-border bg-secondary/30"}`}>
      <div>
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>
      <div className="flex items-center gap-3">
        {uf !== null && <span className="rounded-md bg-[var(--navy)] px-2 py-1 text-xs font-semibold text-primary-foreground">{uf} UF</span>}
        <Switch checked={checked} onCheckedChange={onChange} />
      </div>
    </div>
  );
}

function IncludeItem({ children, icon: Icon }: { children: React.ReactNode; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <li className="flex items-start gap-2 text-foreground/90">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold)]" />
      <span>{children}</span>
    </li>
  );
}

function LineItem({ label, uf }: { label: string; uf: number }) {
  return (
    <div className="flex items-start justify-between gap-3 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="shrink-0 font-semibold tabular-nums text-foreground">{uf} UF</span>
    </div>
  );
}
