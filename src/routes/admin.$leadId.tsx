import { createFileRoute, Link, useNavigate, useParams } from "@tanstack/react-router";
import { ConsultantGate } from "@/lib/consultant-auth";
import { SurveyHeader, headerButtonClass } from "@/components/survey-kit";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Scale, ArrowLeft, Copy, Save, Download, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MarkdownView } from "@/components/MarkdownView";
import { printProposal } from "@/lib/proposal-document";
import {
  automationBlueprintMD,
  buildPricing,
  clp,
  commercialProposalMD,
  execSummaryMD,
  fmtDate,
  loadLeads,
  pricingTotals,
  uf,
  upsertLead,
  websitePRDMD,
  type Lead,
  type PricingState,
} from "@/lib/legaltech";
import { STATUS_STYLES } from "./admin.index";

export const Route = createFileRoute("/admin/$leadId")({
  head: () => ({
    meta: [
      { title: "Detalle de Diagnóstico — Panel Consultor LegalTech" },
      { name: "description", content: "Cotizador en UF y generador de entregables para estudios de abogados." },
      { property: "og:title", content: "Detalle de Diagnóstico — Panel Consultor LegalTech" },
      { property: "og:description", content: "Motor de precios en UF, PRD, blueprint de automatización y propuesta comercial." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LeadDetail,
});

function LeadDetail() {
  const navigate = useNavigate();
  return (
    <ConsultantGate onExit={() => navigate({ to: "/" })}>
      <LeadDetailContent />
    </ConsultantGate>
  );
}

function LeadDetailContent() {
  const { leadId } = useParams({ from: "/admin/$leadId" });
  const [lead, setLead] = useState<Lead | null>(null);
  const [pricing, setPricing] = useState<PricingState | null>(null);
  const [pago, setPago] = useState("");
  const [internas, setInternas] = useState("");

  useEffect(() => {
    const found = loadLeads().find((l) => l.id === leadId) ?? null;
    setLead(found);
    if (found) {
      setPricing(buildPricing(found));
      setPago(found.notes?.pago ?? "50% pie a la firma, 50% contra entrega.");
      setInternas(found.notes?.internas ?? "");
      if (found.status === "nuevo") {
        const updated = { ...found, status: "revisado" as const };
        upsertLead(updated);
        setLead(updated);
      }
    }
  }, [leadId]);

  const totals = useMemo(() => (pricing ? pricingTotals(pricing) : null), [pricing]);

  const docs = useMemo(() => {
    if (!lead || !pricing) return null;
    const l = { ...lead, notes: { pago, internas } };
    return {
      resumen: execSummaryMD(l, pricing),
      prd: websitePRDMD(l, pricing),
      blueprint: automationBlueprintMD(l, pricing),
      propuesta: commercialProposalMD(l, pricing),
    };
  }, [lead, pricing, pago, internas]);

  const [tab, setTab] = useState<keyof NonNullable<typeof docs>>("resumen");

  if (!lead || !pricing || !totals || !docs) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/50 px-4">
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">Diagnóstico no encontrado.</p>
          <Button asChild className="mt-4">
            <Link to="/admin">Volver al panel</Link>
          </Button>
        </div>
      </div>
    );
  }

  const save = () => {
    const updated: Lead = { ...lead, pricing, notes: { pago, internas } };
    upsertLead(updated);
    setLead(updated);
    toast.success("Cambios guardados");
  };

  const approve = () => {
    const updated: Lead = { ...lead, pricing, notes: { pago, internas }, status: "enviado" };
    upsertLead(updated);
    setLead(updated);
    toast.success("Propuesta enviada por email", { description: `Enviada a ${lead.contact.email}` });
  };

  const copyMD = async () => {
    try {
      await navigator.clipboard.writeText(docs[tab]);
      toast.success("Markdown copiado al portapapeles");
    } catch {
      toast.error("No fue posible copiar el contenido");
    }
  };

  const TITLES: Record<string, string> = {
    resumen: "Resumen Ejecutivo",
    prd: "Website & Portal PRD",
    blueprint: "Legal Automation Blueprint",
    propuesta: "Propuesta Comercial",
  };

  const downloadPDF = () => {
    printProposal({
      title: TITLES[tab] ?? "Propuesta",
      markdown: docs[tab],
      sector: "abogados",
      clientName: lead.firm.estudio,
    });
  };

  const setItem = (id: string, value: number) =>
    setPricing({ ...pricing, items: pricing.items.map((i) => (i.id === id ? { ...i, uf: value } : i)) });

  return (
    <div className="min-h-screen bg-muted/50">
      <SurveyHeader
        icon={<Scale className="size-5" />}
        title={lead.firm.estudio}
        subtitle={`${lead.contact.nombre} · ${fmtDate(lead.createdAt)}`}
        right={
          <div className="flex items-center gap-2">
            <Badge className={STATUS_STYLES[lead.status]}>{lead.status.toUpperCase()}</Badge>
            <Button asChild variant="outline" size="sm" className={headerButtonClass}>
              <Link to="/admin">
                <ArrowLeft className="size-4" /> Volver
              </Link>
            </Button>
          </div>
        }
      />

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        {/* COLUMNA IZQUIERDA */}
        <div className="space-y-6">
          <Card title="1. Diagnóstico del Cliente">
            <Section label="Contacto">
              <Info k="Nombre" v={lead.contact.nombre} />
              <Info k="Email" v={lead.contact.email} />
              <Info k="Teléfono" v={lead.contact.telefono} />
            </Section>
            <Section label="Datos del negocio">
              <Info k="Razón social" v={lead.firm.razonSocial} />
              <Info k="Dirección" v={lead.firm.direccion} />
              <Info k="Teléfono" v={lead.firm.telefono} />
              <Info k="Horario" v={lead.firm.horario} />
              <Info k="Público objetivo" v={lead.firm.publicos.join(", ")} />
            </Section>
            <Section label="Alcance solicitado">
              <Info k="Sitio Web" v={(lead.scope?.website ?? true) ? "Solicitado" : "No solicitado"} />
              <Info
                k="Automatización Operativa"
                v={(lead.scope?.automation ?? lead.bottlenecks.length > 0) ? "Solicitada" : "No solicitada"}
              />
            </Section>
            <Section label="Presencia web">
              <Info k="¿Tiene dominio?" v={lead.digital.tieneDominio === false ? "No" : "Sí"} />
              <Info k="Dominio" v={lead.digital.dominio} />
              <Info k="Correo" v={lead.digital.correo} />
              <Info k="Tono" v={lead.digital.tono} />
              <Info k="Paleta" v={lead.digital.paleta} />
              <Info k="Pasarelas de pago" v={(lead.pasarelas?.length ? lead.pasarelas : lead.pasarela ? [lead.pasarela] : []).join(", ") || "—"} />
            </Section>
            <Section label="Áreas de práctica">
              <div className="flex flex-wrap gap-2">
                {lead.areas.length ? (
                  lead.areas.map((a) => (
                    <Badge key={a} variant="secondary" className="bg-muted text-foreground/80">
                      {a === "Otra" && lead.areaOtra ? `Otra: ${lead.areaOtra}` : a}
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs text-muted-foreground/70">Sin selección</span>
                )}
              </div>
            </Section>
            <Section label="Cuellos de botella">
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {lead.bottlenecks.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </Section>
            <Section label="Add-ons solicitados">
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {(lead.addons ?? lead.features).map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </Section>
            {(lead.aiModules ?? []).length > 0 && (
              <Section label="Módulos de IA solicitados">
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  {(lead.aiModules ?? []).map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </Section>
            )}
          </Card>

          <Card title="2. Motor de Precios (UF)">
            <div className="grid gap-3 sm:grid-cols-2">
              <NumField label="Base Sitio Web Jurídico" value={pricing.baseSitio} onChange={(v) => setPricing({ ...pricing, baseSitio: v })} />
              <NumField label="Costo por especialidad / área" value={pricing.porArea} onChange={(v) => setPricing({ ...pricing, porArea: v })} />
              <NumField label="Automatización (PJUD / Escrituras)" value={pricing.automatizacion} onChange={(v) => setPricing({ ...pricing, automatizacion: v })} />
              <NumField label="Pasarela de pagos" value={pricing.pasarela} onChange={(v) => setPricing({ ...pricing, pasarela: v })} />
              <NumField label="Módulo IA Jurisprudencial" value={pricing.iaJuris} onChange={(v) => setPricing({ ...pricing, iaJuris: v })} />
              <NumField label="Portal de clientes" value={pricing.portal} onChange={(v) => setPricing({ ...pricing, portal: v })} />
            </div>

            <div className="mt-6 space-y-5">
              <SliderField
                label={`Descuento aplicado — ${pricing.descuento}%`}
                value={pricing.descuento}
                max={40}
                onChange={(v) => setPricing({ ...pricing, descuento: v })}
              />
              <SliderField
                label={`Retainer / mantenimiento mensual — ${pricing.retainer}%`}
                value={pricing.retainer}
                max={20}
                onChange={(v) => setPricing({ ...pricing, retainer: v })}
              />
            </div>

            <div className="mt-6">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Overrides por línea</p>
              <div className="space-y-2">
                {pricing.items.map((i) => (
                  <div key={i.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
                    <span className="flex-1 text-sm text-foreground/80">{i.label}</span>
                    <Input
                      type="number"
                      value={i.uf}
                      onChange={(e) => setItem(i.id, Number(e.target.value))}
                      className="w-24 text-right"
                    />
                    <span className="text-xs text-muted-foreground">UF</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <Total label="Subtotal" value={uf(totals.subtotal)} sub={clp(totals.subtotal)} />
              <Total label="Total Proyecto" value={uf(totals.total)} sub={clp(totals.total)} highlight />
              <Total label="Retainer mensual" value={`${uf(totals.retainer)}/mes`} sub={clp(totals.retainer)} />
            </div>
          </Card>

          <Card title="3. Notas y Condiciones">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs text-foreground/80">Términos de pago</Label>
                <Textarea rows={3} value={pago} onChange={(e) => setPago(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-foreground/80">Notas internas del consultor</Label>
                <Textarea rows={4} value={internas} onChange={(e) => setInternas(e.target.value)} placeholder="Observaciones, riesgos, próximos pasos…" />
              </div>
            </div>
          </Card>
        </div>

        {/* COLUMNA DERECHA */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={copyMD}>
              <Copy className="mr-1 h-4 w-4" /> Copiar / Exportar en MD
            </Button>
            <Button variant="outline" size="sm" onClick={save}>
              <Save className="mr-1 h-4 w-4" /> Guardar
            </Button>
            <Button variant="outline" size="sm" onClick={downloadPDF}>
              <Download className="mr-1 h-4 w-4" /> Descargar PDF
            </Button>
            <Button size="sm" className="ml-auto" onClick={approve}>
              <Send className="mr-1 h-4 w-4" /> Aprobar y Enviar Propuesta por Email
            </Button>
          </div>

          <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
              <TabsTrigger value="resumen">1. Resumen</TabsTrigger>
              <TabsTrigger value="prd">2. Website PRD</TabsTrigger>
              <TabsTrigger value="blueprint">3. Automation</TabsTrigger>
              <TabsTrigger value="propuesta">4. Propuesta</TabsTrigger>
            </TabsList>
            {(["resumen", "prd", "blueprint", "propuesta"] as const).map((k) => (
              <TabsContent key={k} value={k}>
                <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                  <div className="max-h-[70vh] overflow-auto pr-1">
                    <MarkdownView markdown={docs[k]} />
                  </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </main>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card shadow-sm">
      <div className="border-b border-border px-5 py-4">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-5 last:mb-0">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      {children}
    </div>
  );
}

function Info({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-border py-1.5 text-sm last:border-0">
      <span className="text-muted-foreground">{k}</span>
      <span className="text-right font-medium text-foreground">{v || "—"}</span>
    </div>
  );
}

function NumField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

function SliderField({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="space-y-2">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Slider value={[value]} max={max} step={1} onValueChange={(v) => onChange(v[0])} />
    </div>
  );
}

function Total({ label, value, sub, highlight }: { label: string; value: string; sub: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl border p-4 ${highlight ? "border-primary bg-primary text-primary-foreground" : "border-border bg-muted/50"}`}>
      <p className={`text-xs ${highlight ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{label}</p>
      <p className={`mt-1 text-xl font-semibold ${highlight ? "text-primary-foreground" : "text-foreground"}`}>{value}</p>
      <p className={`text-xs ${highlight ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{sub}</p>
    </div>
  );
}
