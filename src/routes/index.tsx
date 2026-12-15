import { createFileRoute, Link } from "@tanstack/react-router";
import { OptionPicker, PALETTE_CUSTOM_LABEL, SurveyHeader, isOtherEntry, SurveyHero, SurveyStepper, ToggleRow, headerButtonClass, heroSubtitle } from "@/components/survey-kit";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Scale, ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck, Globe, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  ADDONS,
  AI_MODULE_OPTIONS,
  AREAS,
  BOTTLENECKS,
  PALETAS,
  PASARELAS,
  PUBLICOS,
  TONOS,
  upsertLead,
  type Lead,
} from "@/lib/legaltech";
import { submitLead } from "@/lib/lead-sync";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Diagnóstico Gratuito de Modernización | Estudios de Abogados en Chile" },
      {
        name: "description",
        content:
          "Diagnóstico gratuito de modernización legal para estudios de abogados en Chile: sitio web corporativo, portal de clientes y automatización operativa (PJUD, SII, RPA).",
      },
      { property: "og:title", content: "Diagnóstico Gratuito de Modernización | Estudios de Abogados en Chile" },
      {
        property: "og:description",
        content: "Un consultor revisa sus respuestas y le envía una propuesta a medida en 48 horas hábiles.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DiagnosticoPage,
});

type StepKey = "contacto" | "firma" | "branding" | "areas" | "features" | "automatizacion";

const STEP_LABELS: Record<StepKey, string> = {
  contacto: "Contacto",
  firma: "Firma / Estudio",
  branding: "Sitio Web & Branding",
  areas: "Áreas de Práctica",
  features: "Funcionalidades avanzadas",
  automatizacion: "Automatización",
};

type FormState = {
  contact: { nombre: string; email: string; telefono: string };
  firm: { estudio: string; razonSocial: string; direccion: string; telefono: string; horario: string; propuestaValor: string; publicos: string[] };
  digital: { tieneDominio: boolean; dominio: string; correo: string; tono: string; paleta: string };
  scope: { website: boolean; automation: boolean };
  areas: string[];
  areaOtra: string;
  addons: string[];
  pasarelas: string[];
  aiModules: string[];
  bottlenecks: string[];
};

const emptyForm = (): FormState => ({
  contact: { nombre: "", email: "", telefono: "" },
  firm: { estudio: "", razonSocial: "", direccion: "", telefono: "", horario: "Lun a Vie 09:00–20:00 · Sáb 10:00–14:00", propuestaValor: "", publicos: [] },
  digital: { tieneDominio: true, dominio: "", correo: "", tono: TONOS[0], paleta: PALETAS[0] },
  scope: { website: true, automation: false },
  areas: [],
  areaOtra: "",
  addons: [],
  pasarelas: [],
  aiModules: [],
  bottlenecks: [],
});

function DiagnosticoPage() {
  const [index, setIndex] = useState(0);
  const [data, setData] = useState<FormState>(emptyForm());
  const [done, setDone] = useState(false);

  const steps: StepKey[] = useMemo(
    () =>
      data.scope.website
        ? ["contacto", "firma", "branding", "areas", "features", "automatizacion"]
        : ["contacto", "firma", "automatizacion"],
    [data.scope.website],
  );

  const current = steps[Math.min(index, steps.length - 1)];
  const stepNumber = Math.min(index, steps.length - 1) + 1;

  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const canContinue = () => {
    if (current === "contacto") return !!data.contact.nombre.trim() && /\S+@\S+\.\S+/.test(data.contact.email);
    if (current === "firma") return data.firm.estudio.trim().length > 1;
    if (current === "branding") return !!data.digital.tono && (!data.digital.tieneDominio || !!data.digital.dominio.trim());
    return true;
  };

  const submit = () => {
    const features = [...data.addons];
    const gateways = data.pasarelas.filter((g) => !isOtherEntry(g));
    if (gateways.length) features.push(`Pasarela de pagos ${gateways.join(", ")}`);
    features.push(...data.aiModules);
    const lead: Lead = {
      id: `lead-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: "nuevo",
      contact: data.contact,
      firm: data.firm,
      digital: {
        dominio: data.scope.website && data.digital.tieneDominio ? data.digital.dominio : "",
        correo: data.digital.correo,
        tono: data.digital.tono,
        paleta: data.digital.paleta,
        tieneDominio: data.digital.tieneDominio,
      },
      scope: data.scope,
      areas: data.scope.website ? data.areas : [],
      areaOtra: data.areaOtra,
      addons: data.scope.website ? data.addons : [],
      pasarelas: data.scope.website ? data.pasarelas : [],
      aiModules: data.scope.website ? data.aiModules : [],
      bottlenecks: data.scope.automation ? data.bottlenecks : [],
      features: data.scope.website ? features : [],
      notes: { pago: "50% pie a la firma, 50% contra entrega.", internas: "" },
    };
    upsertLead(lead);
    submitLead({
      sector: "abogados",
      source: "lawyer-tech-proposal",
      contact_name: data.contact.nombre,
      company_name: data.firm.estudio,
      email: data.contact.email,
      phone: data.contact.telefono,
      wants_website: data.scope.website,
      wants_automation: data.scope.automation,
      answers: lead,
    });
    setDone(true);
    toast.success("Diagnóstico enviado", { description: "Un consultor revisará su caso en 48 horas hábiles." });
  };

  return (
    <div className="min-h-screen bg-muted/50">
      <SurveyHeader
        icon={<Scale className="size-5" />}
        title="Consultoría Tecnológica"
        subtitle="Para Estudios de Abogados en Chile"
        right={
          <Button asChild variant="outline" size="sm" className={headerButtonClass}>
            <Link to="/admin">Panel Consultor</Link>
          </Button>
        }
      />

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {done ? (
          <div className="rounded-xl border border-border bg-card p-8 text-center shadow-sm">
            <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
            <h2 className="mt-4 text-xl font-semibold text-foreground">Diagnóstico recibido</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Gracias, {data.contact.nombre}. Prepararemos el diagnóstico de modernización de{" "}
              {data.firm.estudio || "su estudio"} y le enviaremos la propuesta a {data.contact.email} en 48 horas
              hábiles.
            </p>
            <Button
              className="mt-6"
              onClick={() => {
                setData(emptyForm());
                setIndex(0);
                setDone(false);
              }}
            >
              Volver
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <SurveyHero
                title="Diagnóstico tecnológico de su estudio"
                subtitle={heroSubtitle(steps.length, "estudio jurídico")}
              />
              <div className="mt-8">
                <SurveyStepper steps={steps.map((k) => STEP_LABELS[k])} current={stepNumber - 1} />
              </div>
              <div className="mt-6 border-t border-border" />
            </div>

            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-foreground">
                {current === "contacto" && "Datos de contacto"}
                {current === "firma" && "Datos de la firma o estudio"}
                {current === "branding" && "Presencia digital y branding"}
                {current === "areas" && "Áreas de práctica"}
                {current === "features" && "Funcionalidades avanzadas, Pagos e IA"}
                {current === "automatizacion" && "Automatización operativa"}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {current === "contacto" &&
                  "Comencemos con los datos del socio o abogado, estos datos serán usados para enviar la propuesta comercial"}
                {current === "firma" && "Información institucional del bufete y alcance que desea solicitar."}
                {current === "branding" && "Cómo se ve hoy su estudio en internet."}
                {current === "areas" && "Seleccione todas las especialidades que ejerce el estudio."}
                {current === "features" &&
                  "Formulario de contacto, WhatsApp, Google Maps y widget de accesibilidad ya vienen incluidos en el sitio base. Aquí marque add-ons avanzados, pasarelas de pago y módulos de IA."}
                {current === "automatizacion" &&
                  "Además del sitio, ¿quiere incluir un roadmap de automatización operativa (SII, conciliación bancaria, remuneraciones, RPA)?"}
              </p>

              <div className="mt-6 space-y-5">
                {current === "contacto" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Nombre completo del socio / abogado" className="sm:col-span-2">
                      <Input
                        value={data.contact.nombre}
                        onChange={(e) => setData({ ...data, contact: { ...data.contact, nombre: e.target.value } })}
                        placeholder="Ej. María José Vergara"
                      />
                    </Field>
                    <Field label="Email corporativo">
                      <Input
                        type="email"
                        value={data.contact.email}
                        onChange={(e) => setData({ ...data, contact: { ...data.contact, email: e.target.value } })}
                        placeholder="socio@estudio.cl"
                      />
                    </Field>
                    <Field label="Teléfono de contacto">
                      <Input
                        value={data.contact.telefono}
                        onChange={(e) => setData({ ...data, contact: { ...data.contact, telefono: e.target.value } })}
                        placeholder="+56 9 1234 5678"
                      />
                    </Field>
                  </div>
                )}

                {current === "firma" && (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Nombre del estudio / bufete">
                        <Input
                          value={data.firm.estudio}
                          onChange={(e) => setData({ ...data, firm: { ...data.firm, estudio: e.target.value } })}
                          placeholder="Estudio Vergara & Cía."
                        />
                      </Field>
                      <Field label="Razón social">
                        <Input
                          value={data.firm.razonSocial}
                          onChange={(e) => setData({ ...data, firm: { ...data.firm, razonSocial: e.target.value } })}
                          placeholder="Vergara y Compañía SpA"
                        />
                      </Field>
                      <Field label="Dirección" className="sm:col-span-2">
                        <Input
                          value={data.firm.direccion}
                          onChange={(e) => setData({ ...data, firm: { ...data.firm, direccion: e.target.value } })}
                          placeholder="Av. Apoquindo 3000, Las Condes"
                        />
                      </Field>
                      <Field label="Teléfono de la empresa">
                        <Input
                          value={data.firm.telefono}
                          onChange={(e) => setData({ ...data, firm: { ...data.firm, telefono: e.target.value } })}
                          placeholder="+56 2 2345 6789"
                        />
                      </Field>
                      <Field label="Horario de atención">
                        <Input
                          value={data.firm.horario}
                          onChange={(e) => setData({ ...data, firm: { ...data.firm, horario: e.target.value } })}
                          placeholder="Lun a Vie, 09:00 – 18:00"
                        />
                      </Field>
                      <Field label="Propuesta de valor / concepto" className="sm:col-span-2">
                        <Textarea
                          rows={3}
                          value={data.firm.propuestaValor}
                          onChange={(e) => setData({ ...data, firm: { ...data.firm, propuestaValor: e.target.value } })}
                          placeholder="Ej.: Defensa laboral cercana, con honorarios claros y atención online"
                        />
                      </Field>
                      <Field label="Público objetivo" className="sm:col-span-2">
                        <OptionGrid
                          options={PUBLICOS}
                          selected={data.firm.publicos}
                          onChange={(v) => setData({ ...data, firm: { ...data.firm, publicos: v } })}
                        />
                      </Field>
                    </div>

                    <div className="border-t border-border pt-5">
                      <p className="text-sm font-medium text-foreground">¿Qué alcance quiere solicitar?</p>
                      <SwitchCard
                        icon={<Globe className="size-5" />}
                        title="Solicitar Sitio Web"
                        detail="Sitio corporativo completo con páginas core, Google Maps, WhatsApp, formulario, widget de accesibilidad WCAG 2.1 AA y add-ons opcionales."
                        checked={data.scope.website}
                        onChange={(v) => setData({ ...data, scope: { ...data.scope, website: v } })}
                      />
                    </div>
                  </>
                )}

                {current === "branding" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="¿Tiene dominio registrado?" className="sm:col-span-2">
                      <OptionPicker
                        options={["Sí", "No"]}
                        value={data.digital.tieneDominio ? "Sí" : "No"}
                        onChange={(v) =>
                          setData({
                            ...data,
                            digital: { ...data.digital, tieneDominio: v === "Sí", dominio: v === "Sí" ? data.digital.dominio : "" },
                          })
                        }
                      />
                    </Field>

                    {data.digital.tieneDominio && (
                      <Field label="Nombre del dominio">
                        <Input
                          type="url"
                          value={data.digital.dominio}
                          onChange={(e) => setData({ ...data, digital: { ...data.digital, dominio: e.target.value } })}
                          placeholder="www.estudio.cl"
                        />
                      </Field>
                    )}

                    <Field label="Correo corporativo">
                      <Input
                        value={data.digital.correo}
                        onChange={(e) => setData({ ...data, digital: { ...data.digital, correo: e.target.value } })}
                        placeholder="contacto@estudio.cl"
                      />
                    </Field>

                    <Field label="Tono de marca" className="sm:col-span-2">
                      <OptionPicker
                        options={TONOS}
                        value={data.digital.tono}
                        onChange={(v) => setData({ ...data, digital: { ...data.digital, tono: v } })}
                      />
                    </Field>
                    <Field label="Paleta de colores" className="sm:col-span-2">
                      <OptionPicker
                        options={PALETAS}
                        value={data.digital.paleta}
                        onChange={(v) => setData({ ...data, digital: { ...data.digital, paleta: v } })}
                        custom={PALETTE_CUSTOM_LABEL}
                      />
                    </Field>
                  </div>
                )}

                {current === "areas" && (
                  <div className="space-y-4">
                    <OptionGrid
                      options={AREAS}
                      selected={data.areas}
                      onChange={(v) => setData({ ...data, areas: v })}
                    />
                    {data.areas.includes("Otra") && (
                      <Field label="Indique su área de práctica">
                        <Input
                          value={data.areaOtra}
                          onChange={(e) => setData({ ...data, areaOtra: e.target.value })}
                          placeholder="Ej. Derecho Migratorio"
                        />
                      </Field>
                    )}
                  </div>
                )}

                {current === "features" && (
                  <div className="space-y-6">
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Add-ons del sitio
                      </p>
                      <OptionGrid
                        options={ADDONS}
                        selected={data.addons}
                        onChange={(v) => setData({ ...data, addons: v })}
                      />
                    </div>
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Pasarelas de pago
                      </p>
                      <OptionGrid
                        options={PASARELAS}
                        selected={data.pasarelas}
                        onChange={(v) => setData({ ...data, pasarelas: v })}
                      />
                    </div>
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Módulos de IA
                      </p>
                      <OptionGrid
                        options={AI_MODULE_OPTIONS}
                        selected={data.aiModules}
                        onChange={(v) => setData({ ...data, aiModules: v })}
                      />
                    </div>
                  </div>
                )}

                {current === "automatizacion" && (
                  <div className="space-y-5">
                    <p className="text-sm font-medium text-foreground">¿Quiere solicitar Automatización Operativa?</p>
                    <SwitchCard
                      icon={<Bot className="size-5" />}
                      title="Solicitar Automatización Operativa"
                      detail="Diagnóstico de cuellos de botella y roadmap modular por fases"
                      checked={data.scope.automation}
                      onChange={(v) => setData({ ...data, scope: { ...data.scope, automation: v } })}
                    />
                    <p className="text-xs text-muted-foreground">
                      Si lo deja desactivado, la propuesta se enfocará únicamente en el sitio web
                    </p>

                    {data.scope.automation && (
                      <div className="border-t border-border pt-5">
                        <p className="text-sm font-medium text-foreground">Cuellos de botella operativos</p>
                        <p className="mb-3 text-sm text-muted-foreground">
                          Marque las ineficiencias que hoy consumen horas facturables.
                        </p>
                        <OptionGrid
                          options={BOTTLENECKS}
                          selected={data.bottlenecks}
                          onChange={(v) => setData({ ...data, bottlenecks: v })}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-5">
                <Button variant="outline" onClick={() => setIndex((s) => Math.max(0, s - 1))} disabled={index === 0}>
                  <ArrowLeft className="mr-1 h-4 w-4" /> Atrás
                </Button>
                {stepNumber < steps.length ? (
                  <Button
                    
                    onClick={() => setIndex((s) => s + 1)}
                    disabled={!canContinue()}
                  >
                    Continuar <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                ) : (
                  <Button  onClick={submit}>
                    Solicitar Diagnóstico y propuesta <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="mx-auto max-w-3xl px-4 pb-10 sm:px-6">
        <div className="flex items-start gap-2 rounded-xl border border-border bg-card p-4 text-xs text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <p>Sus datos se procesan bajo Ley 19.628. No compartimos información con terceros.</p>
        </div>
      </footer>
    </div>
  );
}

function SwitchCard({
  icon,
  title,
  detail,
  checked,
  onChange,
}: {
  icon: React.ReactNode;
  title: string;
  detail: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="mt-3">
      <ToggleRow icon={icon} title={title} subtitle={detail} checked={checked} onChange={onChange} />
    </div>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`space-y-2 ${className}`}>
      <Label className="text-xs font-medium text-foreground/80">{label}</Label>
      {children}
    </div>
  );
}

function OptionGrid({
  options,
  selected,
  onChange,
}: {
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  return <OptionPicker options={options} value={selected} multiple onChange={onChange} />;
}
